-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: localhost    Database: shan_portfolio
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `shan_portfolio`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `shan_portfolio` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `shan_portfolio`;

--
-- Table structure for table `shan_categories`
--

DROP TABLE IF EXISTS `shan_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `name` varchar(30) NOT NULL COMMENT '分类名称',
  `icon` varchar(30) NOT NULL COMMENT '图标标识',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='美食分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_categories`
--

LOCK TABLES `shan_categories` WRITE;
/*!40000 ALTER TABLE `shan_categories` DISABLE KEYS */;
INSERT INTO `shan_categories` VALUES (1,'汉堡炸鸡','burger',1),(2,'奶茶饮品','drink',2),(3,'快餐简餐','fastfood',3),(4,'火锅烧烤','hotpot',4),(5,'日韩料理','japanese',5),(6,'川湘菜','sichuan',6),(7,'面食粥点','noodle',7),(8,'甜品烘焙','dessert',8);
/*!40000 ALTER TABLE `shan_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shan_dishes`
--

DROP TABLE IF EXISTS `shan_dishes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_dishes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '菜品ID',
  `shop_id` int unsigned NOT NULL COMMENT '所属商家',
  `name` varchar(80) NOT NULL COMMENT '菜品名称',
  `image` varchar(255) NOT NULL DEFAULT '' COMMENT '菜品图片',
  `price` decimal(6,2) NOT NULL DEFAULT '0.00' COMMENT '价格',
  `description` varchar(255) NOT NULL DEFAULT '' COMMENT '菜品描述',
  `sales` int NOT NULL DEFAULT '0' COMMENT '销量',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 1上架 0下架',
  PRIMARY KEY (`id`),
  KEY `idx_shan_dishes_shop` (`shop_id`),
  CONSTRAINT `fk_shan_dishes_shop` FOREIGN KEY (`shop_id`) REFERENCES `shan_shops` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='菜品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_dishes`
--

LOCK TABLES `shan_dishes` WRITE;
/*!40000 ALTER TABLE `shan_dishes` DISABLE KEYS */;
INSERT INTO `shan_dishes` VALUES (1,1,'巨无霸汉堡','/images/shan_dish_burger.jpg',24.00,'双层牛肉饼搭配生菜与特制酱料',860,1),(2,1,'麦辣鸡腿堡','/images/shan_dish_chicken_burger.jpg',22.00,'整块鸡腿肉现炸，微辣酥脆',1200,1),(3,1,'中薯条','/images/shan_dish_fries.jpg',12.00,'金黄酥脆，经典配餐',1500,1),(4,1,'可口可乐（中杯）','/images/shan_dish_cola.jpg',9.00,'冰镇可乐，畅爽解腻',990,1),(5,2,'冰鲜柠檬水','/images/shan_dish_lemonade.jpg',4.00,'现切柠檬，酸甜清爽',3200,1),(6,2,'珍珠奶茶','/images/shan_dish_bubble_tea.jpg',7.00,'Q弹珍珠搭配香浓奶茶',2800,1),(7,2,'圣代冰淇淋','/images/shan_dish_sundae.jpg',6.00,'香草口味，细腻顺滑',1500,1),(8,2,'芝士奶盖茶','/images/shan_dish_bubble_tea.jpg',9.00,'咸香奶盖与茶香交融',1100,1),(9,3,'番茄鸳鸯锅','/images/shan_dish_hotpot.jpg',58.00,'一半番茄一半麻辣，满足不同口味',620,1),(10,3,'精品毛肚','/images/shan_dish_tripe.jpg',32.00,'七上八下，爽脆弹牙',780,1),(11,3,'精选肥牛卷','/images/shan_dish_beef_slices.jpg',42.00,'雪花纹理，入口即化',690,1),(12,3,'手打虾滑','/images/shan_dish_shrimp_paste.jpg',38.00,'现打虾滑，鲜嫩弹滑',540,1),(13,4,'味千招牌拉面','/images/shan_dish_ramen.jpg',32.00,'豚骨浓汤配秘制叉烧',760,1),(14,4,'日式煎饺','/images/shan_dish_gyoza.jpg',18.00,'底部焦脆，馅料多汁',520,1),(15,4,'日式炸鸡块','/images/shan_dish_fried_chicken.jpg',22.00,'外酥里嫩，搭配柠檬',480,1),(16,4,'抹茶冰淇淋','/images/shan_dish_sundae.jpg',12.00,'宇治抹茶，微苦回甘',390,1),(17,5,'东坡肘子','/images/shan_dish_pork_knuckle.jpg',68.00,'慢火炖煮，肥而不腻',320,1),(18,5,'宫保鸡丁','/images/shan_dish_kungpao.jpg',38.00,'花生与鸡丁的经典搭配',610,1),(19,5,'麻婆豆腐','/images/shan_dish_mapo_tofu.jpg',26.00,'麻辣鲜香，下饭首选',720,1),(20,5,'米饭','/images/shan_dish_rice.jpg',3.00,'东北五常大米',1400,1),(21,6,'草本汤猪软骨面','/images/shan_dish_herbal_noodle.jpg',35.00,'草本慢熬汤底，软骨软糯',880,1),(22,6,'香辣牛肉面','/images/shan_dish_beef_noodle.jpg',32.00,'大块牛肉，香辣过瘾',950,1),(23,6,'卤蛋','/images/shan_dish_egg.jpg',5.00,'卤香入味',1300,1),(24,6,'酸梅汤','/images/shan_dish_lemonade.jpg',8.00,'生津解腻，冰镇更佳',760,1),(25,7,'香辣鸡腿堡','/images/shan_dish_chicken_burger.jpg',15.00,'整块鸡腿肉，香辣多汁',1600,1),(26,7,'华莱士全鸡','/images/shan_dish_roast_chicken.jpg',29.00,'整只烤鸡，外皮酥香',980,1),(27,7,'大份薯条','/images/shan_dish_fries.jpg',11.00,'现炸大份，分享装',1200,1),(28,7,'大杯可乐','/images/shan_dish_cola.jpg',8.00,'冰爽大杯，畅饮解渴',1400,1),(29,8,'多肉葡萄','/images/shan_dish_grape_tea.jpg',19.00,'整颗葡萄果肉，清甜多汁',2100,1),(30,8,'芝芝莓莓','/images/shan_dish_strawberry_tea.jpg',22.00,'草莓果肉搭配芝士奶盖',1800,1),(31,8,'烤黑糖波波牛乳','/images/shan_dish_brown_sugar_milk.jpg',18.00,'黑糖珍珠与鲜牛乳',1600,1),(32,8,'满杯红柚','/images/shan_dish_grape_tea.jpg',16.00,'红柚果粒，酸甜清爽',1200,1),(33,9,'烤羊肉串（10串）','/images/shan_dish_skewer.jpg',45.00,'精选羊肉，炭火现烤',700,1),(34,9,'烤鸡翅（5个）','/images/shan_dish_chicken_wing.jpg',30.00,'秘制腌料，外焦里嫩',650,1),(35,9,'蒜蓉茄子','/images/shan_dish_eggplant.jpg',18.00,'蒜香浓郁，软糯入味',480,1),(36,9,'烤韭菜','/images/shan_dish_chive.jpg',12.00,'清爽解腻的烧烤搭档',420,1),(37,10,'拿铁（大杯）','/images/shan_dish_latte.jpg',33.00,'浓缩咖啡与丝滑牛奶',900,1),(38,10,'美式咖啡（大杯）','/images/shan_dish_latte.jpg',30.00,'清爽纯粹的黑咖啡',760,1),(39,10,'焦糖玛奇朵','/images/shan_dish_latte.jpg',35.00,'焦糖香甜，层次丰富',680,1),(40,10,'提拉米苏','/images/shan_dish_tiramisu.jpg',28.00,'咖啡酒香与芝士的经典',520,1);
/*!40000 ALTER TABLE `shan_dishes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shan_favorites`
--

DROP TABLE IF EXISTS `shan_favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_favorites` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '收藏ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `shop_id` int unsigned NOT NULL COMMENT '商家ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shan_favorites_user_shop` (`user_id`,`shop_id`),
  KEY `fk_shan_favorites_shop` (`shop_id`),
  CONSTRAINT `fk_shan_favorites_shop` FOREIGN KEY (`shop_id`) REFERENCES `shan_shops` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_shan_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `shan_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_favorites`
--

LOCK TABLES `shan_favorites` WRITE;
/*!40000 ALTER TABLE `shan_favorites` DISABLE KEYS */;
INSERT INTO `shan_favorites` VALUES (1,2,2,'2026-11-27 20:10:00'),(2,2,8,'2026-11-28 10:20:00'),(3,3,1,'2026-11-28 12:30:00'),(4,3,7,'2026-11-29 09:10:00'),(5,4,3,'2026-11-29 18:40:00'),(6,5,6,'2026-11-30 13:15:00'),(7,6,5,'2026-12-01 19:05:00'),(8,7,9,'2026-12-02 21:00:00'),(9,8,10,'2026-12-02 10:30:00'),(10,9,4,'2026-12-03 08:50:00'),(11,2,9,'2026-12-07 13:32:49');
/*!40000 ALTER TABLE `shan_favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shan_order_items`
--

DROP TABLE IF EXISTS `shan_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_order_items` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '明细ID',
  `order_id` int unsigned NOT NULL COMMENT '订单ID',
  `dish_id` int unsigned NOT NULL COMMENT '菜品ID',
  `dish_name` varchar(80) NOT NULL COMMENT '菜品名称快照',
  `price` decimal(6,2) NOT NULL DEFAULT '0.00' COMMENT '下单单价',
  `quantity` int NOT NULL DEFAULT '1' COMMENT '数量',
  PRIMARY KEY (`id`),
  KEY `idx_shan_order_items_order` (`order_id`),
  KEY `fk_shan_order_items_dish` (`dish_id`),
  CONSTRAINT `fk_shan_order_items_dish` FOREIGN KEY (`dish_id`) REFERENCES `shan_dishes` (`id`),
  CONSTRAINT `fk_shan_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `shan_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单明细表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_order_items`
--

LOCK TABLES `shan_order_items` WRITE;
/*!40000 ALTER TABLE `shan_order_items` DISABLE KEYS */;
INSERT INTO `shan_order_items` VALUES (1,1,2,'麦辣鸡腿堡',22.00,1),(2,1,3,'中薯条',12.00,1),(3,1,4,'可口可乐（中杯）',9.00,2),(4,2,5,'冰鲜柠檬水',4.00,2),(5,2,6,'珍珠奶茶',7.00,1),(6,2,7,'圣代冰淇淋',6.00,1),(7,3,9,'番茄鸳鸯锅',58.00,1),(8,3,10,'精品毛肚',32.00,1),(9,3,11,'精选肥牛卷',42.00,1),(10,4,21,'草本汤猪软骨面',35.00,1),(11,4,24,'酸梅汤',8.00,1),(12,5,29,'多肉葡萄',19.00,1),(13,5,30,'芝芝莓莓',22.00,1),(14,6,17,'东坡肘子',68.00,1),(15,6,19,'麻婆豆腐',26.00,1),(16,6,20,'米饭',3.00,1),(17,7,33,'烤羊肉串（10串）',45.00,1),(18,7,34,'烤鸡翅（5个）',30.00,1),(19,7,36,'烤韭菜',12.00,1),(20,8,37,'拿铁（大杯）',33.00,1),(21,8,40,'提拉米苏',28.00,1),(22,9,13,'味千招牌拉面',32.00,1),(23,9,14,'日式煎饺',18.00,1),(24,10,25,'香辣鸡腿堡',15.00,2),(25,10,27,'大份薯条',11.00,1),(26,10,28,'大杯可乐',8.00,1),(27,11,1,'巨无霸汉堡',24.00,1),(28,11,4,'可口可乐（中杯）',9.00,1),(29,12,38,'美式咖啡（大杯）',30.00,1),(30,12,39,'焦糖玛奇朵',35.00,1),(31,13,5,'冰鲜柠檬水',4.00,2),(32,13,6,'珍珠奶茶',7.00,1),(33,14,25,'香辣鸡腿堡',15.00,1);
/*!40000 ALTER TABLE `shan_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shan_orders`
--

DROP TABLE IF EXISTS `shan_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_orders` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '订单ID',
  `order_no` varchar(32) NOT NULL COMMENT '订单号',
  `user_id` int unsigned NOT NULL COMMENT '下单用户',
  `shop_id` int unsigned NOT NULL COMMENT '商家',
  `total_amount` decimal(8,2) NOT NULL DEFAULT '0.00' COMMENT '订单总额',
  `address` varchar(200) NOT NULL DEFAULT '' COMMENT '收货地址',
  `status` varchar(20) NOT NULL DEFAULT 'pending' COMMENT 'pending/preparing/delivering/completed/cancelled',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shan_orders_no` (`order_no`),
  KEY `idx_shan_orders_user` (`user_id`),
  KEY `fk_shan_orders_shop` (`shop_id`),
  CONSTRAINT `fk_shan_orders_shop` FOREIGN KEY (`shop_id`) REFERENCES `shan_shops` (`id`),
  CONSTRAINT `fk_shan_orders_user` FOREIGN KEY (`user_id`) REFERENCES `shan_users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_orders`
--

LOCK TABLES `shan_orders` WRITE;
/*!40000 ALTER TABLE `shan_orders` DISABLE KEYS */;
INSERT INTO `shan_orders` VALUES (1,'SHAN202611270001',2,1,52.00,'北京市海淀区中关村大街1号 3号楼 502','completed','2026-11-27 12:10:00'),(2,'SHAN202611280001',3,2,21.00,'北京市海淀区人民大学 品园 2 号楼','completed','2026-11-28 15:20:00'),(3,'SHAN202611290001',4,3,132.00,'北京市海淀区知春路 6 号院 1 单元','completed','2026-11-29 19:05:00'),(4,'SHAN202611300001',5,6,43.00,'北京市海淀区丹棱街 5 号 B 座','completed','2026-11-30 11:45:00'),(5,'SHAN202612010001',2,8,41.00,'北京市海淀区中关村大街 1 号 3 号楼 502','completed','2026-12-01 14:30:00'),(6,'SHAN202612010002',6,5,97.00,'北京市海淀区中关村南大街 12 号','completed','2026-12-01 18:20:00'),(7,'SHAN202612020001',7,9,87.00,'北京市海淀区人大南路 9 号 2 单元','completed','2026-12-02 20:40:00'),(8,'SHAN202612020002',8,10,61.00,'北京市海淀区海淀黄庄 8 号楼','completed','2026-12-02 09:15:00'),(9,'SHAN202612030001',2,4,50.00,'北京市海淀区中关村大街 1 号 3 号楼 502','delivering','2026-12-03 11:20:00'),(10,'SHAN202612030002',3,7,49.00,'北京市海淀区人民大学 品园 2 号楼','preparing','2026-12-03 11:50:00'),(11,'SHAN202612030003',4,1,33.00,'北京市海淀区知春路 6 号院 1 单元','pending','2026-12-03 12:05:00'),(12,'SHAN202612030004',5,10,65.00,'北京市海淀区丹棱街 5 号 B 座','cancelled','2026-11-26 10:00:00'),(13,'SHAN1796621569590907',2,2,17.00,'北京市海淀区中关村大街59号 品园5号楼 302','pending','2026-12-07 13:32:49'),(14,'SHAN1796621848259917',2,7,17.00,'北京市海淀区测试路1号','pending','2026-12-07 13:37:28');
/*!40000 ALTER TABLE `shan_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shan_shops`
--

DROP TABLE IF EXISTS `shan_shops`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_shops` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '商家ID',
  `category_id` int unsigned NOT NULL COMMENT '所属分类',
  `name` varchar(80) NOT NULL COMMENT '商家名称',
  `image` varchar(255) NOT NULL DEFAULT '' COMMENT '商家封面',
  `rating` decimal(2,1) NOT NULL DEFAULT '4.5' COMMENT '评分',
  `monthly_sales` int NOT NULL DEFAULT '0' COMMENT '月售',
  `delivery_time` int NOT NULL DEFAULT '30' COMMENT '配送时长(分钟)',
  `delivery_fee` decimal(6,2) NOT NULL DEFAULT '0.00' COMMENT '配送费',
  `min_order` decimal(6,2) NOT NULL DEFAULT '0.00' COMMENT '起送价',
  `notice` varchar(255) NOT NULL DEFAULT '' COMMENT '店铺公告',
  `address` varchar(200) NOT NULL DEFAULT '' COMMENT '店铺地址',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 1营业 0休息',
  PRIMARY KEY (`id`),
  KEY `idx_shan_shops_category` (`category_id`),
  CONSTRAINT `fk_shan_shops_category` FOREIGN KEY (`category_id`) REFERENCES `shan_categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='商家表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_shops`
--

LOCK TABLES `shan_shops` WRITE;
/*!40000 ALTER TABLE `shan_shops` DISABLE KEYS */;
INSERT INTO `shan_shops` VALUES (1,3,'麦当劳（中关村店）','/images/shan_shop_1.jpg',4.8,3200,25,3.00,20.00,'麦辣鸡腿堡限时第二份半价，欢迎品尝。','北京市海淀区中关村大街1号',1),(2,2,'蜜雪冰城（人大店）','/images/shan_shop_2.jpg',4.7,5600,20,2.00,10.00,'柠檬水第二杯半价，冰凉一夏。','北京市海淀区中关村大街59号',1),(3,4,'海底捞火锅（海淀店）','/images/shan_shop_3.jpg',4.9,1800,35,5.00,60.00,'堂食外卖同价，生日免费送果盘。','北京市海淀区海淀大街3号',1),(4,5,'味千拉面（食宝街店）','/images/shan_shop_4.jpg',4.5,900,30,4.00,25.00,'招牌豚骨汤底每日现熬。','北京市海淀区中关村食宝街2层',1),(5,6,'眉州东坡（中关村店）','/images/shan_shop_5.jpg',4.6,1200,40,6.00,50.00,'川菜老字号，满100减15。','北京市海淀区中关村南大街6号',1),(6,7,'和府捞面（欧美汇店）','/images/shan_shop_6.jpg',4.7,1500,30,3.00,30.00,'一碗草本汤面，暖胃更暖心。','北京市海淀区丹棱街欧美汇B1',1),(7,1,'华莱士（海淀桥店）','/images/shan_shop_7.jpg',4.2,2600,25,2.00,15.00,'全鸡套餐限时特价 29 元。','北京市海淀区海淀桥西200米',1),(8,2,'喜茶（中关村店）','/images/shan_shop_8.jpg',4.8,4300,20,3.00,12.00,'多肉葡萄回归，第二杯半价。','北京市海淀区中关村大街15号',1),(9,4,'木屋烧烤（人大店）','/images/shan_shop_9.jpg',4.6,800,35,5.00,40.00,'夜宵满80减10，现点现烤。','北京市海淀区人民大学南路9号',1),(10,8,'星巴克（海淀黄庄店）','/images/shan_shop_10.jpg',4.8,2100,15,4.00,20.00,'大杯拿铁今日特调，甜点第二份半价。','北京市海淀区海淀黄庄地铁站A口',1);
/*!40000 ALTER TABLE `shan_shops` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shan_users`
--

DROP TABLE IF EXISTS `shan_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shan_users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  `phone` varchar(20) NOT NULL DEFAULT '' COMMENT '手机号',
  `role` varchar(10) NOT NULL DEFAULT 'user' COMMENT '角色 user/admin',
  `avatar` varchar(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shan_users_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shan_users`
--

LOCK TABLES `shan_users` WRITE;
/*!40000 ALTER TABLE `shan_users` DISABLE KEYS */;
INSERT INTO `shan_users` VALUES (1,'admin','$2b$10$uyy0WvU9jjdxpWAH9jRVQejRvzdRY4NBwY16EA8uqsQrdZEDUruE2','13800000000','admin','','2026-12-07 13:23:54'),(2,'shanhs','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000001','user','','2026-12-07 13:23:54'),(3,'xiaoming','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000002','user','','2026-12-07 13:23:54'),(4,'lisi','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000003','user','','2026-12-07 13:23:54'),(5,'wangwu','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000004','user','','2026-12-07 13:23:54'),(6,'zhaoliu','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000005','user','','2026-12-07 13:23:54'),(7,'sunqi','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000006','user','','2026-12-07 13:23:54'),(8,'zhuba','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000007','user','','2026-12-07 13:23:54'),(9,'qianjiu','$2b$10$aVGhs4RYA00NfCG3DEg93u.9dCc4KMvdk0AOOSxrUgtwZH4ULBF/G','13800000008','user','','2026-12-07 13:23:54');
/*!40000 ALTER TABLE `shan_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 14:01:03
