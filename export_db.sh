#!/bin/bash
# This script exports the 'violencia_genero_db' MySQL database to a gzipped SQL file.
mysqldump -u root -p --protocol=tcp \
--single-transaction \
--routines \
--triggers \
--default-character-set=utf8mb4 \
violencia_genero_db | gzip > violencia_genero_db.sql.gz