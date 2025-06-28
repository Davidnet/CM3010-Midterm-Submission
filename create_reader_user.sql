-- =================================================================
-- SQL Script for Creating a Read-Only User for violencia_genero_db
-- Target DBMS: MySQL 8.0
-- =================================================================

CREATE USER 'read_only_user'@'%' IDENTIFIED BY 'QueryP@ssw0rd456!';

GRANT SELECT ON violencia_genero_db.* TO 'read_only_user'@'%';

FLUSH PRIVILEGES;

SHOW GRANTS FOR 'read_only_user'@'%';