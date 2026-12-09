# Frederique Hajjali Hypnose — Site Cloudflare Pages

Site professionnel hébergé sur Cloudflare Pages, prêt à être déployé.

## Structure

```
├── index.html          # Page principale (HTML Hallmark-polished)
├── images/             # Tous les assets images
│   ├── logo.jpg
│   ├── hero.webp
│   └── ... (autres images)
└── README.md
```

## Déploiement sur Cloudflare Pages

### Option 1 : Via Git (Recommandé)
1. Poussez ce dossier sur votre repo GitHub
2. Dans Cloudflare Pages, créez un nouveau projet
3. Connectez votre repo
4. Build command: (laissez vide)
5. Build output directory: `.` ou `/`
6. Déployé ✓

### Option 2 : Upload direct
1. Allez sur https://dash.cloudflare.com
2. Cloudflare Pages → Create a project → Upload assets
3. Uploadez tout le contenu (index.html + dossier images/)
4. Déployé ✓

## Configuration du domaine

Après déploiement, dans Cloudflare :
1. **DNS** → Nameservers → Changez les nameservers chez Hostinger vers les nameservers Cloudflare
2. **Email Routing** → Configurez le routage vers contact@frederiquehajjalihypnose.fr
3. **SSL/TLS** → Automatic HTTPS rewrite : ON

## Formulaire de contact

Le formulaire utilise Formspree. Pour l'activer :
1. Allez sur https://formspree.io
2. Créez un formulaire pour votre domaine
3. Remplacez `YOUR_FORM_ID` dans l'HTML par votre ID Formspree
4. Les emails arrivent dans votre boîte Cloudflare Email Routing

## Contenu à personnaliser

Dans `index.html`, remplacez :
- Email : `contact@frederiquehajjalihypnose.fr`
- Téléphone : `+33 6 62 04 35 05`
- Formspree ID : `YOUR_FORM_ID`

## Performance

- ✓ Hallmark-compliant (tokens CSS, accessibility, responsive)
- ✓ Cloudflare Pages CDN global
- ✓ Automatic HTTPS + Compression
- ✓ Zero build step (HTML statique)

---

**Site créé avec Hallmark · Hébergé sur Cloudflare Pages**
