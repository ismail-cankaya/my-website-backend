-- Integration tests empty their tables before every test, so they get their own
-- database and never touch the development data in my_website.
CREATE DATABASE my_website_test;
