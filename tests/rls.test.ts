import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('real PostgreSQL policies isolate drafts and restrict project and storage writes to the owner', async () => {
  const db = new PGlite();
  try {
    // Model Supabase-provided schemas and roles; execute the actual application migration unchanged.
    await db.exec(`
      create role anon; create role authenticated;
      create schema auth; create schema storage;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth,storage,public to anon,authenticated;
      grant execute on function auth.uid() to anon,authenticated;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text references storage.buckets(id),name text);
      alter table storage.objects enable row level security;
      grant select,insert,delete on storage.objects to authenticated;
      create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
      grant execute on function storage.foldername(text) to authenticated;
    `);
    await db.exec(
      await readFile(new URL('../supabase/migrations/001_portfolio.sql', import.meta.url), 'utf8'),
    );
    const owner = '00000000-0000-4000-8000-000000000001',
      other = '00000000-0000-4000-8000-000000000002';
    await db.exec(`insert into auth.users values('${owner}'),('${other}'); insert into public.portfolio_admins values('${owner}');
      insert into public.projects(slug,title,category,summary,description) values('private-project','Secret draft','Web application','Private draft summary','This story must never appear in public.');`);
    await db.exec('set role anon');
    assert.equal((await db.query('select * from public.projects')).rows.length, 3);
    await assert.rejects(
      db.exec("update public.projects set status='published' where slug='private-project'"),
    );
    await assert.rejects(db.exec('select * from public.portfolio_admins'));
    await db.exec(
      `reset role; set role authenticated; select set_config('request.jwt.claim.sub','${other}',false)`,
    );
    assert.equal((await db.query('select * from public.projects')).rows.length, 3);
    assert.equal((await db.query('select * from public.portfolio_admins')).rows.length, 0);
    await assert.rejects(db.exec(`insert into public.portfolio_admins values('${other}')`));
    await assert.rejects(
      db.exec(
        "insert into public.projects(slug,title,category,summary,description) values('injected-project','Injected project','Web application','Unwanted project summary','A project inserted by a non-owner account.')",
      ),
    );
    assert.equal(
      (
        await db.query(
          "update public.projects set title='Hijacked' where slug='litera-smart-library' returning id",
        )
      ).rows.length,
      0,
    );
    assert.equal(
      (await db.query("delete from public.projects where slug='litera-smart-library' returning id"))
        .rows.length,
      0,
    );
    await assert.rejects(
      db.exec(
        `insert into storage.objects(bucket_id,name) values('project-images','${other}/bad.png')`,
      ),
    );
    await db.exec(`select set_config('request.jwt.claim.sub','${owner}',false)`);
    assert.equal((await db.query('select * from public.projects')).rows.length, 4);
    assert.equal((await db.query('select * from public.portfolio_admins')).rows.length, 1);
    await db.exec("update public.projects set status='published' where slug='private-project'");
    await db.exec(
      `insert into storage.objects(bucket_id,name) values('project-images','${owner}/good.png')`,
    );
    await assert.rejects(
      db.exec(
        `insert into storage.objects(bucket_id,name) values('project-images','${other}/wrong-folder.png')`,
      ),
    );
    await db.exec('reset role; set role anon');
    assert.equal((await db.query('select * from public.projects')).rows.length, 4);
    await db.exec(
      `reset role; set role authenticated; select set_config('request.jwt.claim.sub','${owner}',false)`,
    );
    assert.equal(
      (await db.query("delete from public.projects where slug='private-project' returning id")).rows
        .length,
      1,
    );
  } finally {
    await db.close();
  }
});
