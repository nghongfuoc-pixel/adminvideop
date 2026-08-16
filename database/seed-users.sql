-- Seed data for users.db
-- Loaded once when the database is first created in the browser.

-- Admin account (Email: admin@video.com, Password: admin123)
-- SHA-256("admin123") = 240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9
INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, status, created_at, updated_at)
VALUES (1, 'admin@video.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'System Administrator', 'admin', 'active', '2026-07-01T00:00:00.000Z', '2026-07-01T00:00:00.000Z');

-- 10 demo USER-role accounts for the Phân quyền (permissions) page.
-- All share the same demo password: user1234
-- SHA-256("user1234") = 831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb
INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, status, created_at, updated_at) VALUES
(2, 'user1@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 1', 'user', 'active', '2026-07-02T00:00:00.000Z', '2026-07-02T00:00:00.000Z'),
(3, 'user2@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 2', 'user', 'active', '2026-07-03T00:00:00.000Z', '2026-07-03T00:00:00.000Z'),
(4, 'user3@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 3', 'user', 'active', '2026-07-04T00:00:00.000Z', '2026-07-04T00:00:00.000Z'),
(5, 'user4@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 4', 'user', 'active', '2026-07-05T00:00:00.000Z', '2026-07-05T00:00:00.000Z'),
(6, 'user5@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 5', 'user', 'active', '2026-07-06T00:00:00.000Z', '2026-07-06T00:00:00.000Z'),
(7, 'user6@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 6', 'user', 'active', '2026-07-07T00:00:00.000Z', '2026-07-07T00:00:00.000Z'),
(8, 'user7@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 7', 'user', 'inactive', '2026-07-08T00:00:00.000Z', '2026-07-08T00:00:00.000Z'),
(9, 'user8@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 8', 'user', 'active', '2026-07-09T00:00:00.000Z', '2026-07-09T00:00:00.000Z'),
(10, 'user9@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 9', 'user', 'active', '2026-07-10T00:00:00.000Z', '2026-07-10T00:00:00.000Z'),
(11, 'user10@demo.com', '831c237928e6212bedaa4451a514ace3174562f6761f6a157a2fe5082b36e2fb', 'Demo User 10', 'user', 'active', '2026-07-11T00:00:00.000Z', '2026-07-11T00:00:00.000Z');
