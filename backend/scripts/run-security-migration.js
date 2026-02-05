/**
 * Script de migration pour le nouveau système de sécurité RBAC/ABAC
 * Exécute le fichier SQL de migration
 */

const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/config/sequelize');

async function runMigration() {
    try {
        console.log('🔄 Starting security system migration...\n');

        // Lire le fichier SQL
        // Remonter de backend/scripts/ vers la racine erp-system/ puis dans database/migrations/
        const migrationPath = path.join(__dirname, '..', '..', 'database', 'migrations', '001_security_system_migration.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

        console.log('📄 Migration file loaded');
        console.log('🗄️  Connecting to database...');

        // Tester la connexion
        await sequelize.authenticate();
        console.log('✅ Database connection established\n');

        // Nettoyer et découper le SQL en instructions
        // On enlève les commentaires et on découpe par ;
        const statements = migrationSQL
            .replace(/--.*$/gm, '') // Enlever commentaires ligne
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);

        console.log(`ℹ️  Found ${statements.length} SQL statements to execute.`);

        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];

            // Ignorer BEGIN/COMMIT car Sequelize gère ses propres transactions ou mode autocommit
            if (statement.toUpperCase() === 'BEGIN' || statement.toUpperCase() === 'COMMIT') {
                continue;
            }

            try {
                process.stdout.write(`⏳ Executing statement ${i + 1}/${statements.length}... `);
                await sequelize.query(statement);
                console.log('✅');
            } catch (err) {
                console.log('❌');
                console.error(`\n⚠️  Error executing statement #${i + 1}:`);
                console.error(statement);
                console.error('\nError details:', err.message);
                if (err.original) {
                    console.error('Original Code:', err.original.code);
                    console.error('Original Error:', err.original.message);
                }

                // Si l'erreur est "la colonne existe déjà", on continue
                if (err.original && err.original.code === '42701') { // duplicate_column
                    console.log('⚠️  Column already exists, continuing...');
                    continue;
                }

                // Si l'erreur est "la relation existe déjà", on continue
                if (err.original && err.original.code === '42P07') { // duplicate_table
                    console.log('⚠️  Table/Relation already exists, continuing...');
                    continue;
                }

                throw err;
            }
        }

        console.log('\n✅ Migration completed successfully!');
        console.log('\n📊 Summary:');
        console.log('   - Created tables: sites, departments');
        console.log('   - Created tables: delegations, audit_logs, validation_requests');
        console.log('   - Added columns to users: role_code, site_id, department_id, manager_id, etc.');
        console.log('   - Inserted default departments');
        console.log('   - Assigned ADMIN_SYSTEM role to admin user');

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Migration failed. Error details:');
        console.error('Message:', error.message);
        if (error.original) {
            console.error('Original Error:', error.original.message);
            console.error('Code:', error.original.code);
            console.error('Detail:', error.original.detail);
        }
        process.exit(1);
    }
}

// Exécuter la migration
runMigration();
