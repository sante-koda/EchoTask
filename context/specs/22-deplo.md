Read `context/AGENTS.md` before starting

Act as a Senior DevOps Engineer. I need you to deploy my full-stack web application (Django backend + React/static frontend) onto an Ubuntu deployment server according to the following specifications and server guidelines:

### SERVER & DEPLOYMENT SPECS
- Server IP: 192.168.5.20
- SSH / System User: ictlab
- Database System: PostgreSQL
- Database User: ictlab
- Database Password: Mzuni#2025
- Web Server: Nginx
- Assigned Frontend Port: 7171
- Assigned Backend Port: 7272
- Deployment Directory: /var/www/bict.com/bict2026_projects/finalyearprojects/smart_meeting_tracker

### INSTRUCTIONS TO EXECUTE

1. FIREWALL (UFW):
   - Configure UFW to allow incoming TCP traffic on port 7171 and port 7272.
   - Reload UFW and verify active port rules.

2. POSTGRESQL DATABASE:
   - Access the PostgreSQL shell using the system administrator/postgres user.
   - Create a database named `smart_tracker_db`.
   - Ensure user `ictlab` with password `Mzuni#2025` is created and has ALL PRIVILEGES granted on `smart_tracker_db`.
   - Update backend environment/settings variables to match these credentials and execute `python manage.py makemigrations` and `python manage.py migrate`.

3. SYSTEMD & GUNICORN (BACKEND SERVICE):
   - Create and configure a systemd service file at `/etc/systemd/system/smart_tracker_backend.service`.
   - Run Gunicorn bound to `127.0.0.1:8000` executing the WSGI application.
   - Reload systemd, start, and enable the service.

4. NGINX CONFIGURATION:
   - Create an Nginx configuration file at `/etc/nginx/sites-available/smart_tracker.conf`.
   - Block 1 (Frontend): Listen on port 7171 with root pointing to the static build directory, handling SPA client-side routing (`try_files $uri $uri/ /index.html;`).
   - Block 2 (Backend API): Listen on port 7272, proxying requests to `http://127.0.0.1:8000`, including proper proxy headers (`Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`) and static asset alias mapping for Django admin.
   - Symlink the file to `/etc/nginx/sites-enabled/`, run `nginx -t` to test syntax, and restart Nginx.

Execute these commands step-by-step and confirm status upon completion.