// MongoDB initialisation script — runs once on first container start
db = db.getSiblingDB('mediavault');

db.createCollection('jobstatuses');
db.createCollection('downloads');
db.createCollection('ratelimits');
db.createCollection('users');

// jobstatuses indexes
db.jobstatuses.createIndex({ jobId: 1 }, { unique: true, name: 'jobId_unique' });
db.jobstatuses.createIndex({ status: 1 }, { name: 'status_idx' });
db.jobstatuses.createIndex({ ip: 1 }, { name: 'ip_idx' });
db.jobstatuses.createIndex({ createdAt: -1 }, { name: 'createdAt_desc' });
db.jobstatuses.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'ttl_expiresAt', sparse: true });
db.jobstatuses.createIndex({ failedAt: 1 }, { expireAfterSeconds: 86400, name: 'ttl_failedAt', sparse: true });

// downloads indexes
db.downloads.createIndex({ sessionId: 1, createdAt: -1 }, { name: 'session_history' });
db.downloads.createIndex({ sessionId: 1, isFavorite: 1 }, { name: 'session_favorites' });
db.downloads.createIndex({ ip: 1, createdAt: -1 }, { name: 'ip_downloads' });
db.downloads.createIndex({ platform: 1 }, { name: 'platform_idx' });
db.downloads.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000, name: 'ttl_90d' });

// ratelimits indexes
db.ratelimits.createIndex({ key: 1 }, { unique: true });
db.ratelimits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// users indexes
db.users.createIndex({ email: 1 }, { unique: true });

// Seed admin user (CHANGE PASSWORD before production!)
db.users.insertOne({
  email: 'admin@mediavault.app',
  role: 'admin',
  createdAt: new Date(),
  // Generate hash with: node -e "require('bcryptjs').hash('changeme',12).then(console.log)"
  passwordHash: '$2a$12$PLACEHOLDER_HASH_CHANGE_BEFORE_PRODUCTION_USE',
});

print('MediaVault DB initialised: collections + indexes created. Change admin password!');
