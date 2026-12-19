# Maison: luxury jewellery e-commerce

```
maison/
├── docker-compose.yml        Postgres 16
├── backend/                  Django + DRF
│   ├── config/               settings, urls, wsgi
│   ├── apps/
│   │   ├── accounts/         custom User (email login), roles, addresses, permissions
│   │   ├── catalog/          Category, Collection, Material, Product, Variant (stock), images, favourites
│   │   ├── orders/           Order, items, status events, Payment (Paystack), shipping methods
│   │   ├── promotions/       DiscountCode
│   │   ├── cms/              SiteSettings, Banner, Testimonial, Newsletter
│   │   └── auditlog/         AuditLog
│   └── scripts/seed_demo.py  demo data (flagged is_demo)
└── frontend/                 Next.js 14 + TypeScript + Tailwind
    └── src/
        ├── app/(store)/      storefront routes
        ├── app/admin/        admin dashboard routes
        ├── components/       store/, admin/, ui/
        └── lib/              api, cart, auth, paystack
```

## Run
```bash
docker compose up -d
cd backend && cp .env.example .env
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations accounts catalog promotions orders cms auditlog
python manage.py migrate && python manage.py createsuperuser
python manage.py runserver

cd ../frontend && cp .env.example .env.local && npm install && npm run dev
```

## Next phases
1. Serializers/viewsets, cart + discount validation, Paystack init + webhook (idempotent stock decrement)
2. Seed command, storefront pages
3. Admin dashboard, reports (CSV/PDF), audit hooks, emails

## Render preview deployment

The included `render.yaml` defines a Docker web service and a PostgreSQL database.
In Render, create a Blueprint and connect this repository. The web service runs
Next.js and Django together and applies migrations on startup.

The free database expires after 30 days. The preview has no Paystack credentials
and is unsuitable for real orders. Uploaded files on the free service are
ephemeral. Use durable media storage and a paid database before production use.

The preview initializes the product catalog, public content and shipping methods
from `storefront.json` when the database is empty. It does not import user
accounts or orders. The separate `seed_demo` command is not run automatically.
