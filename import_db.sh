#!/bin/bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS violencia_genero_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
gunzip < violencia_genero_db.sql.gz | mysql -u root -p violencia_genero_db