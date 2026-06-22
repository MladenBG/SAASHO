

PRACENJE NA VPS

htop




psql -U postgres -d postgres -c "CREATE DATABASE meltingdb;"


kreiranje tabela is sheme

psql -U postgres -d meltingdb -f schema.sql





možete koristiti za prijavu:

1. Klijentski nalozi (Reseller Dashboard):

email: client@test.com 
lozinka: 123456




2. Administratorski nalozi (Admin Panel):
Email: admin@test.com
Lozinka: 123456


Database Name (PGDATABASE): saas_site_builder
Kompletni podaci za povezivanje sa bazom iz 
.env
 fajla su:

Host: localhost
Port: 5432
User (PGUSER): postgres
Password (PGPASSWORD): postgres
