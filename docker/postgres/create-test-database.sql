-- Integration tests empty their tables before every test, so they get their own
-- database and never touch the development data in my_website.
CREATE DATABASE my_website_test;

-- The admin panel's end-to-end tests (frontend, Phase 6) reset and seed their own
-- database before every run.
CREATE DATABASE my_website_e2e;
