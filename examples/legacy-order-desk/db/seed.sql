INSERT INTO users (id, username, password, role) VALUES (1,'lan','lan123','staff'),(2,'minh','minh123','manager');
INSERT INTO customers (id, name, phone) VALUES (1,'Tiem Hoa Mai','0900000001'),(2,'Quan An Bep Nha','0900000002'),(3,'Cong ty Sao Viet','0900000003');
INSERT INTO products (id, sku, name, price) VALUES (1,'BK-01','Banh kem dau 20cm',350000),(2,'BM-02','Banh mi bo toi',25000),(3,'CF-03','Ca phe hat 500g',185000);
INSERT INTO orders (id, code, customer_id, status, discount_pct, total, created_by, created_at) VALUES
 (1,'DH-0001',1,'confirmed',0,400000,1,'2026-11-01T09:00:00Z'),
 (2,'DH-0002',2,'confirmed',10,499500,2,'2026-11-01T10:30:00Z'),
 (3,'DH-0003',3,'draft',0,185000,1,'2026-11-02T08:15:00Z'),
 (4,'DH-0004',1,'cancelled',0,350000,2,'2026-11-02T11:00:00Z');
INSERT INTO order_lines (order_id, product_id, qty, unit_price) VALUES
 (1,1,1,350000),(1,2,2,25000),(2,3,3,185000),(3,3,1,185000),(4,1,1,350000);
