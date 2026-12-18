INSERT INTO categories (name, color) VALUES
('Coffee & Tea','#628a71'),('Pantry','#d6a64f'),('Dairy & Eggs','#79a8a0'),('Produce','#90a66c'),('Snacks','#cf8067'),('Household','#7e91a2'),('Personal Care','#a1798c'),('Beverages','#6688a2');
INSERT INTO suppliers (company_name, contact_name, email, phone, lead_time_days, minimum_order_quantity) VALUES
('Northstar Provisions','Maya Patel','orders@northstar.example','+91 11 4000 1201',2,6),
('Greenline Wholesale','Arjun Mehta','supply@greenline.example','+91 22 4000 1302',3,8),
('Daily Harvest Co.','Priya Shah','hello@dailyharvest.example','+91 80 4000 1403',1,4),
('Cedar & Stone Foods','Kabir Rao','trade@cedarstone.example','+91 44 4000 1504',5,6),
('Clearwater Trading','Anaya Das','sales@clearwater.example','+91 33 4000 1605',4,10);
INSERT INTO products (sku,barcode,name,brand,category_id,supplier_id,unit,cost_price,selling_price,tax_rate,safety_days,minimum_order_quantity,pack_size,maximum_stock) VALUES
('COF-001','890100000001','House Blend Coffee 250g','Daybreak',1,1,'bag',240,399,5,2,6,6,120),
('COF-002','890100000002','Single Origin Espresso 250g','Daybreak',1,1,'bag',310,499,5,2,6,6,90),
('COF-003','890100000003','Cold Brew Concentrate 500ml','Low Tide',1,4,'bottle',190,329,12,3,6,6,72),
('COF-004','890100000004','Earl Grey Tea 100g','Kindred',1,1,'tin',120,220,5,2,6,6,60),
('COF-005','890100000005','Jasmine Green Tea 80g','Kindred',1,1,'tin',115,210,5,2,6,6,60),
('PAN-001','890100000006','Rolled Oats 1kg','Fieldnote',2,2,'bag',95,165,5,2,8,8,100),
('PAN-002','890100000007','Almond Butter 300g','Fieldnote',2,2,'jar',210,349,12,3,8,8,80),
('PAN-003','890100000008','Raw Honey 500g','Mellow',2,4,'jar',180,299,5,3,6,6,60),
('PAN-004','890100000009','Pasta Fusilli 500g','Sunday Table',2,2,'pack',62,110,5,2,8,8,120),
('PAN-005','890100000010','Extra Virgin Olive Oil 500ml','Sunday Table',2,4,'bottle',350,549,12,3,6,6,60),
('DAI-001','890100000011','Whole Milk 1L','Meadow',3,3,'carton',48,68,5,1,4,4,48),
('DAI-002','890100000012','Greek Yogurt 400g','Meadow',3,3,'tub',92,145,5,1,4,4,40),
('DAI-003','890100000013','Farmhouse Eggs 6 pack','Meadow',3,3,'pack',68,105,5,1,4,4,36),
('DAI-004','890100000014','Salted Butter 200g','Meadow',3,3,'pack',82,132,5,2,4,4,40),
('PRO-001','890100000015','Avocado each','Green Basket',4,3,'each',32,55,0,1,4,4,32),
('PRO-002','890100000016','Baby Spinach 150g','Green Basket',4,3,'bag',38,65,0,1,4,4,32),
('PRO-003','890100000017','Roma Tomatoes 500g','Green Basket',4,3,'pack',28,48,0,1,4,4,40),
('PRO-004','890100000018','Bananas 1kg','Green Basket',4,3,'bunch',34,58,0,1,4,4,40),
('SNK-001','890100000019','Dark Chocolate 70%','Cocoa Works',5,1,'bar',72,125,12,2,6,6,72),
('SNK-002','890100000020','Sea Salt Potato Crisps','Crisp Co.',5,2,'bag',35,62,12,2,8,8,96),
('SNK-003','890100000021','Roasted Almonds 150g','Fieldnote',5,2,'bag',105,179,12,2,8,8,80),
('SNK-004','890100000022','Granola Bites 6 pack','Daybreak',5,1,'box',88,149,12,2,6,6,60),
('HOM-001','890100000023','Dish Soap 500ml','Clear Home',6,5,'bottle',75,125,18,4,10,10,120),
('HOM-002','890100000024','Recycled Paper Towels 2 pack','Clear Home',6,5,'pack',95,159,18,4,10,10,100),
('HOM-003','890100000025','Cotton Produce Bags 3 pack','Good Habit',6,5,'set',110,189,18,5,10,10,100),
('PER-001','890100000026','Hand Balm 75ml','Small Hours',7,4,'tube',145,239,18,4,6,6,72),
('PER-002','890100000027','Mineral Sunscreen 50ml','Small Hours',7,4,'tube',220,359,18,4,6,6,72),
('PER-003','890100000028','Lavender Hand Wash 250ml','Small Hours',7,4,'bottle',120,199,18,4,6,6,72),
('BEV-001','890100000029','Sparkling Water 750ml','Clearwater',8,5,'bottle',38,75,12,3,10,10,120),
('BEV-002','890100000030','Ginger Lemon Kombucha 330ml','Good Current',8,3,'bottle',72,125,12,2,4,4,48);
INSERT INTO inventory (product_id,current_stock,reserved_stock) VALUES
(1,18,0),(2,34,0),(3,0,0),(4,42,0),(5,27,0),(6,76,0),(7,8,0),(8,24,0),(9,95,0),(10,14,0),
(11,12,0),(12,19,0),(13,26,0),(14,21,0),(15,22,0),(16,5,0),(17,31,0),(18,44,0),(19,15,0),(20,67,0),
(21,38,0),(22,11,0),(23,81,0),(24,53,0),(25,6,0),(26,17,0),(27,4,0),(28,35,0),(29,94,0),(30,9,0);
