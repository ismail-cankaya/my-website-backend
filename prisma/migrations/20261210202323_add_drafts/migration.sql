-- CreateTable
CREATE TABLE "ProjectDraft" (
    "id" UUID NOT NULL,
    "content" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL,
    "hasUnpublishedChanges" BOOLEAN NOT NULL DEFAULT true,
    "updatedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PostDraft" (
    "id" UUID NOT NULL,
    "content" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "hasUnpublishedChanges" BOOLEAN NOT NULL DEFAULT true,
    "updatedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PostDraft_pkey" PRIMARY KEY ("id")
);

-- Back-fill (written by hand): every project and post that already exists gets
-- a draft with the same id, built from its published rows. The shape matches
-- the draft schemas in src/modules/*/*.draft.schema.ts; a missing language
-- becomes empty text, so the draft can still be opened and completed.

-- One project translation as draft JSON, or empty text when the language is missing.
CREATE FUNCTION pg_temp.project_translation_json(project_id UUID, wanted "Locale") RETURNS JSONB AS $$
  SELECT COALESCE(
    (SELECT jsonb_build_object(
        'slug', t."slug", 'title', t."title", 'category', t."category",
        'headline', t."headline", 'summary', t."summary", 'platform', t."platform",
        'role', t."role", 'problem', t."problem", 'solution', t."solution", 'result', t."result")
     FROM "ProjectTranslation" t
     WHERE t."projectId" = project_id AND t."locale" = wanted),
    jsonb_build_object(
        'slug', '', 'title', '', 'category', '', 'headline', '', 'summary', '',
        'platform', '', 'role', '', 'problem', '', 'solution', '', 'result', ''))
$$ LANGUAGE sql;

-- One post translation as draft JSON, or empty text and an empty body.
CREATE FUNCTION pg_temp.post_translation_json(post_id UUID, wanted "Locale") RETURNS JSONB AS $$
  SELECT COALESCE(
    (SELECT jsonb_build_object(
        'slug', t."slug", 'title', t."title", 'excerpt', t."excerpt",
        'author', t."author", 'tags', to_jsonb(t."tags"), 'body', t."body")
     FROM "PostTranslation" t
     WHERE t."postId" = post_id AND t."locale" = wanted),
    jsonb_build_object(
        'slug', '', 'title', '', 'excerpt', '', 'author', '', 'tags', '[]'::jsonb,
        'body', '{"type": "doc", "content": []}'::jsonb))
$$ LANGUAGE sql;

-- A metric label in one language, or empty text.
CREATE FUNCTION pg_temp.metric_label(metric_id UUID, wanted "Locale") RETURNS TEXT AS $$
  SELECT COALESCE(
    (SELECT mt."label" FROM "ProjectMetricTranslation" mt
     WHERE mt."metricId" = metric_id AND mt."locale" = wanted),
    '')
$$ LANGUAGE sql;

INSERT INTO "ProjectDraft" ("id", "content", "version", "sortOrder", "hasUnpublishedChanges", "createdAt", "updatedAt")
SELECT
  p."id",
  jsonb_build_object(
    'year', p."year",
    'technologies', to_jsonb(p."technologies"),
    'isFeatured', p."isFeatured",
    'visual', p."visual",
    'translations', jsonb_build_object(
      'tr', pg_temp.project_translation_json(p."id", 'tr'),
      'en', pg_temp.project_translation_json(p."id", 'en')),
    'metrics', COALESCE(
      (SELECT jsonb_agg(
          jsonb_build_object(
            'value', m."value",
            'format', m."format",
            'decimals', m."decimals",
            'label', jsonb_build_object(
              'tr', pg_temp.metric_label(m."id", 'tr'),
              'en', pg_temp.metric_label(m."id", 'en')))
          ORDER BY m."position")
       FROM "ProjectMetric" m
       WHERE m."projectId" = p."id"),
      '[]'::jsonb)),
  1,
  p."sortOrder",
  false,
  p."createdAt",
  CURRENT_TIMESTAMP
FROM "Project" p;

INSERT INTO "PostDraft" ("id", "content", "version", "hasUnpublishedChanges", "createdAt", "updatedAt")
SELECT
  p."id",
  jsonb_build_object(
    'type', lower(p."type"::text),
    'cover', p."cover",
    'translations', jsonb_build_object(
      'tr', pg_temp.post_translation_json(p."id", 'tr'),
      'en', pg_temp.post_translation_json(p."id", 'en'))),
  1,
  false,
  p."createdAt",
  CURRENT_TIMESTAMP
FROM "Post" p;

-- AddForeignKey
ALTER TABLE "ProjectDraft" ADD CONSTRAINT "ProjectDraft_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_id_fkey" FOREIGN KEY ("id") REFERENCES "ProjectDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostDraft" ADD CONSTRAINT "PostDraft_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_id_fkey" FOREIGN KEY ("id") REFERENCES "PostDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;
