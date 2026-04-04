-- Create profiles table
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  plan text default 'free',
  stripe_customer_id text,
  created_at timestamptz default now()
);

-- Create sites table
create table if not exists sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  domain text not null,
  site_key text unique not null,
  config jsonb default '{}',
  created_at timestamptz default now()
);

-- Create events table
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  site_id uuid references sites(id) on delete cascade,
  type text not null,
  name text,
  location text,
  product text,
  rating int,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Create notification_views table
create table if not exists notification_views (
  id uuid primary key default gen_random_uuid(),
  site_id uuid references sites(id) on delete cascade,
  count int default 0,
  date date not null,
  created_at timestamptz default now(),
  unique(site_id, date)
);

-- Row Level Security
alter table profiles enable row level security;
alter table sites enable row level security;
alter table events enable row level security;
alter table notification_views enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Sites policies
create policy "Users can view own sites" on sites
  for select using (auth.uid() = user_id);
create policy "Users can insert own sites" on sites
  for insert with check (auth.uid() = user_id);
create policy "Users can update own sites" on sites
  for update using (auth.uid() = user_id);
create policy "Users can delete own sites" on sites
  for delete using (auth.uid() = user_id);

-- Events — public insert (for embed script), but only site owner can read
create policy "Anyone can insert events" on events
  for insert with check (true);
create policy "Site owners can read events" on events
  for select using (
    exists (
      select 1 from sites where sites.id = events.site_id and sites.user_id = auth.uid()
    )
  );

-- Notification views
create policy "Site owners can manage views" on notification_views
  for all using (
    exists (
      select 1 from sites where sites.id = notification_views.site_id and sites.user_id = auth.uid()
    )
  );

-- Function to auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
