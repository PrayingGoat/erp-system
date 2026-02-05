DO $$
DECLARE
    rec RECORD;
BEGIN
    SELECT * INTO rec FROM users WHERE email LIKE '%company.com%' LIMIT 1;
    IF rec IS NULL THEN
        RAISE EXCEPTION 'USER NOT FOUND (Count users: %)', (SELECT count(*) FROM users);
    ELSE
        RAISE EXCEPTION 'User Found: Email="%", Hash="%", Active=%, Deleted=%', rec.email, rec.password_hash, rec.is_active, rec.deleted_at;
    END IF;
END $$;
