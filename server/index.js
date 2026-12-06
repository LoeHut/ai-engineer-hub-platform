import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { getDbStatus, getPool, initDatabase } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.API_PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || 'aiengineerhub_super_secret_local_dev_key_2026';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function safeJsonParse(val, fallback) {
  if (val == null) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function makeHandle(email, name) {
  const base = (email?.split('@')[0] || name || 'ai-engineer')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'ai-engineer';
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.authUser = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

async function fetchFullUserState(pool, userId) {
  const [userRows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
  if (!userRows.length) return null;
  const u = userRows[0];

  const [progRows] = await pool.query(
    'SELECT * FROM user_learning_progress WHERE user_id = ?',
    [userId]
  );
  const p = progRows[0];

  const [capRows] = await pool.query(
    'SELECT * FROM capstone_submissions WHERE user_id = ?',
    [userId]
  );

  const capstoneSubmissions = {};
  for (const row of capRows) {
    capstoneSubmissions[row.capstone_id] = {
      capstoneId: row.capstone_id,
      submittedAt: row.submitted_at,
      sourceType: row.source_type,
      repoOrRef: row.repo_or_ref,
      defenseAnswer: row.defense_answer,
      unitScore: row.unit_score,
      judgeScore: row.judge_score,
      latencyMs: row.latency_ms,
      verified: Boolean(row.verified),
      feedback: row.feedback,
    };
  }

  return {
    account: {
      id: u.id,
      googleSub: u.google_sub,
      email: u.email,
      name: u.name,
      avatarUrl: u.avatar_url,
    },
    progress: {
      profile: {
        name: u.name.toUpperCase(),
        handle: u.handle,
        role: u.role_title,
        bio:
          u.bio ||
          'Software developer building evaluated RAG pipelines, PyTorch models, and guarded LLM gateways on AIEngineerHub.',
      },
      persona: p?.persona || 'swe-transition',
      diagnosticCompleted: Boolean(p?.diagnostic_completed),
      diagnosticScores: safeJsonParse(p?.diagnostic_scores_json, {}),
      unlockedStages: [1, 2, 3, 4],
      completedLabs: safeJsonParse(p?.completed_labs_json, []),
      capstoneSubmissions,
      llmCreditsRemaining: p?.llm_credits_remaining ?? 480,
      llmCreditsTotal: p?.llm_credits_total ?? 500,
      weeklyGoalModules: p?.weekly_goal_modules ?? 4,
      weeklyCompletedModules: p?.weekly_completed_modules ?? 0,
      labCodeDrafts: safeJsonParse(p?.lab_code_drafts_json, {}),
    },
    syncedAt: p?.updated_at ? new Date(p.updated_at).toISOString() : new Date().toISOString(),
  };
}

// 1. Health Check
app.get('/api/health', async (_req, res) => {
  const db = getDbStatus();
  let userCount = 0;
  if (db.connected && getPool()) {
    try {
      const [rows] = await getPool().query('SELECT COUNT(*) AS cnt FROM users');
      userCount = rows[0]?.cnt ?? 0;
    } catch {
      // ignore count error
    }
  }
  res.json({
    ok: db.connected,
    mysql: db,
    userCount,
    googleOAuthConfigured: Boolean(GOOGLE_CLIENT_ID),
  });
});

// 2. Google Account Sign-In (supports Real Google ID Token AND Local Google Account Picker)
app.post('/api/auth/google', async (req, res) => {
  const pool = getPool();
  if (!pool || !getDbStatus().connected) {
    return res.status(503).json({
      error: 'MySQL backend belum terhubung. Pastikan layanan MySQL aktif di port 3306.',
    });
  }

  try {
    let googleSub = '';
    let email = '';
    let name = '';
    let avatarUrl = '';

    const { credential, email: devEmail, name: devName, avatarUrl: devAvatar } = req.body || {};

    if (credential && googleClient) {
      // Real Google Identity Services verification
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload?.email || !payload?.sub) {
        return res.status(400).json({ error: 'Token Google tidak valid.' });
      }
      googleSub = payload.sub;
      email = payload.email.toLowerCase();
      name = payload.name || email.split('@')[0];
      avatarUrl = payload.picture || '';
    } else if (devEmail && typeof devEmail === 'string' && devEmail.includes('@')) {
      // Interactive Local Google Account login (persisted directly into real MySQL!)
      email = devEmail.trim().toLowerCase();
      name = (devName && String(devName).trim()) || email.split('@')[0];
      googleSub = `google-local-${Buffer.from(email).toString('hex').slice(0, 32)}`;
      avatarUrl =
        devAvatar ||
        `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=7b4bff,b8f338,ff7eb6`;
    } else {
      return res.status(400).json({
        error: 'Masukkan akun Google (email) yang valid atau Google ID token.',
      });
    }

    const handle = makeHandle(email, name);

    // Upsert user in MySQL
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE google_sub = ? OR email = ? LIMIT 1',
      [googleSub, email]
    );

    let userId;
    if (existing.length > 0) {
      userId = existing[0].id;
      await pool.query(
        'UPDATE users SET last_login_at = CURRENT_TIMESTAMP, avatar_url = COALESCE(NULLIF(?, ""), avatar_url) WHERE id = ?',
        [avatarUrl, userId]
      );
    } else {
      const [inserted] = await pool.query(
        `INSERT INTO users (google_sub, email, name, handle, avatar_url, role_title, bio)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          googleSub,
          email,
          name,
          handle,
          avatarUrl,
          'ASPIRING PRODUCTION AI ENGINEER',
          'Software developer transitioning into Production AI Systems — building evaluated RAG pipelines, PyTorch models, and guarded LLM gateways.',
        ]
      );
      userId = inserted.insertId;

      // Seed default progress record in MySQL
      await pool.query(
        `INSERT INTO user_learning_progress
          (user_id, persona, diagnostic_completed, diagnostic_scores_json, completed_labs_json, lab_code_drafts_json, llm_credits_remaining, llm_credits_total, weekly_goal_modules, weekly_completed_modules)
         VALUES (?, 'swe-transition', 0, '{}', '[]', '{}', 480, 500, 4, 0)`,
        [userId]
      );
    }

    const fullState = await fetchFullUserState(pool, userId);
    const token = jwt.sign({ userId, email, googleSub }, JWT_SECRET, { expiresIn: '14d' });

    return res.json({
      token,
      storageEngine: 'mysql',
      ...fullState,
    });
  } catch (err) {
    console.error('[Auth Google Error]', err);
    return res.status(500).json({ error: 'Gagal memproses autentikasi Google di server.' });
  }
});

// 3. Restore Session & Progress from MySQL
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  const pool = getPool();
  if (!pool || !getDbStatus().connected) {
    return res.status(503).json({ error: 'MySQL offline' });
  }
  try {
    const fullState = await fetchFullUserState(pool, req.authUser.userId);
    if (!fullState) {
      return res.status(404).json({ error: 'User tidak ditemukan di MySQL' });
    }
    return res.json({ storageEngine: 'mysql', ...fullState });
  } catch (err) {
    console.error('[GET /api/auth/me]', err);
    return res.status(500).json({ error: 'Gagal memuat progres dari MySQL' });
  }
});

// 4. Auto-Save Learning Progress to MySQL (Transactional)
app.put('/api/progress', authMiddleware, async (req, res) => {
  const pool = getPool();
  if (!pool || !getDbStatus().connected) {
    return res.status(503).json({ error: 'MySQL offline' });
  }

  const userId = req.authUser.userId;
  const body = req.body || {};
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Update user profile fields
    if (body.profile) {
      await conn.query(
        `UPDATE users
         SET name = ?, handle = ?, role_title = ?, bio = ?
         WHERE id = ?`,
        [
          String(body.profile.name || 'AI ENGINEER').slice(0, 160),
          String(body.profile.handle || 'ai-engineer').slice(0, 100),
          String(body.profile.role || 'ASPIRING PRODUCTION AI ENGINEER').slice(0, 160),
          String(body.profile.bio || ''),
          userId,
        ]
      );
    }

    // Upsert learning progress
    await conn.query(
      `INSERT INTO user_learning_progress
        (user_id, persona, diagnostic_completed, diagnostic_scores_json, completed_labs_json, lab_code_drafts_json, llm_credits_remaining, llm_credits_total, weekly_goal_modules, weekly_completed_modules)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        persona = VALUES(persona),
        diagnostic_completed = VALUES(diagnostic_completed),
        diagnostic_scores_json = VALUES(diagnostic_scores_json),
        completed_labs_json = VALUES(completed_labs_json),
        lab_code_drafts_json = VALUES(lab_code_drafts_json),
        llm_credits_remaining = VALUES(llm_credits_remaining),
        llm_credits_total = VALUES(llm_credits_total),
        weekly_goal_modules = VALUES(weekly_goal_modules),
        weekly_completed_modules = VALUES(weekly_completed_modules)`,
      [
        userId,
        body.persona || 'swe-transition',
        body.diagnosticCompleted ? 1 : 0,
        JSON.stringify(body.diagnosticScores || {}),
        JSON.stringify(Array.isArray(body.completedLabs) ? body.completedLabs : []),
        JSON.stringify(body.labCodeDrafts || {}),
        Number.isFinite(body.llmCreditsRemaining) ? body.llmCreditsRemaining : 480,
        Number.isFinite(body.llmCreditsTotal) ? body.llmCreditsTotal : 500,
        Number.isFinite(body.weeklyGoalModules) ? body.weeklyGoalModules : 4,
        Number.isFinite(body.weeklyCompletedModules) ? body.weeklyCompletedModules : 0,
      ]
    );

    // Upsert capstone submissions
    if (body.capstoneSubmissions && typeof body.capstoneSubmissions === 'object') {
      for (const [capstoneId, sub] of Object.entries(body.capstoneSubmissions)) {
        if (!sub || typeof sub !== 'object') continue;
        await conn.query(
          `INSERT INTO capstone_submissions
            (user_id, capstone_id, source_type, repo_or_ref, defense_answer, unit_score, judge_score, latency_ms, verified, feedback, submitted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
            source_type = VALUES(source_type),
            repo_or_ref = VALUES(repo_or_ref),
            defense_answer = VALUES(defense_answer),
            unit_score = VALUES(unit_score),
            judge_score = VALUES(judge_score),
            latency_ms = VALUES(latency_ms),
            verified = VALUES(verified),
            feedback = VALUES(feedback),
            submitted_at = VALUES(submitted_at)`,
          [
            userId,
            capstoneId,
            sub.sourceType || 'github',
            sub.repoOrRef || '',
            sub.defenseAnswer || '',
            Number(sub.unitScore || 0),
            Number(sub.judgeScore || 0),
            Number(sub.latencyMs || 0),
            sub.verified ? 1 : 0,
            sub.feedback || '',
            sub.submittedAt || new Date().toISOString().slice(0, 10),
          ]
        );
      }
    }

    await conn.commit();
    return res.json({
      ok: true,
      storageEngine: 'mysql',
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    await conn.rollback();
    console.error('[PUT /api/progress]', err);
    return res.status(500).json({ error: 'Gagal menyimpan progres ke MySQL' });
  } finally {
    conn.release();
  }
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`[API] AIEngineerHub Backend running at http://localhost:${PORT}`);
  });
});
