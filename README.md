# 🎨 FLYER STUDIO PRO GENERATOR
## Guide d'Installation & Documentation Complète

---

## 📦 CONTENU DU PLUGIN

```
flyer-studio-pro/
├── manifest.json        ← Configuration UXP Photoshop
├── index.html           ← Interface utilisateur complète
├── styles.css           ← Design premium dark UI
├── main.js              ← Logique principale + 50 templates
├── README.md            ← Ce fichier
└── icons/
    ├── icon_23.png      ← Icône plugin 23px
    └── icon_48.png      ← Icône plugin 48px
```

---

## 🚀 INSTALLATION DANS PHOTOSHOP (UXP)

### Méthode 1 — UXP Developer Tool (Recommandée)

1. **Téléchargez** le dossier `flyer-studio-pro` complet
2. **Ouvrez** Adobe UXP Developer Tool
   - Télécharger sur : https://creativecloud.adobe.com/apps/download/uxp-developer-tool
3. Dans l'onglet **"Add Plugin"**
4. **Naviguez** vers le dossier `flyer-studio-pro/`
5. Sélectionnez le fichier **`manifest.json`**
6. Cliquez **"Load"** puis **"Watch"** pour le mode développement
7. **Ouvrez Photoshop** → Fenêtre → Extensions UXP → **Flyer Studio Pro**

### Méthode 2 — Installation Directe

1. Copiez le dossier `flyer-studio-pro` dans :
   - **macOS**: `~/Library/Application Support/Adobe/UXP/Plugins/`
   - **Windows**: `%AppData%\Adobe\UXP\Plugins\`
2. Redémarrez Photoshop
3. Allez dans **Fenêtre → Extensions → Flyer Studio Pro**

### Méthode 3 — Mode Démo (Sans Photoshop)

Ouvrez simplement `index.html` dans un navigateur moderne.
L'interface complète fonctionne avec aperçu live simulé.

---

## ⚙️ CONFIGURATION REQUISE

| Composant | Version minimum |
|-----------|----------------|
| Adobe Photoshop | 23.0 (2022) ou supérieur |
| UXP Runtime | 6.0+ |
| Navigateur démo | Chrome 90+ / Firefox 88+ / Safari 15+ |
| OS | macOS 10.15+ / Windows 10+ |

---

## 🎯 FONCTIONNALITÉS — GUIDE D'UTILISATION

### 📋 ONGLET TEMPLATES

**Sélectionner un Template :**
1. Utilisez les filtres par catégorie (Party, Club, Birthday, etc.)
2. Tapez dans la barre de recherche pour filtrer
3. Cliquez sur une vignette pour sélectionner le template
4. Cliquez **"Charger dans Photoshop"** pour créer le document

**50 Templates disponibles :**
- 🎉 Party (5 templates) — Glow Night, Neon Pulse, Fire Night...
- 🔊 Club (5 templates) — Underground, Bass Reactor, Electric Sky...
- 🎂 Birthday (5 templates) — Birthday Bash, Golden Years, Sweet 30...
- 🥂 Lounge (5 templates) — Velvet Lounge, Gold Reserve, Midnight Jazz...
- 💎 Premium (5 templates) — Noir Excellence, Diamond Class, Red Carpet...
- 🌍 Afro (5 templates) — Afro Nation, Kizomba Night, Amapiano Vibes...
- 🎵 R&B (5 templates) — Smooth R&B, Trap Queen, Blue Note...
- ☀️ Summer (5 templates) — Beach Party, Rooftop Summer, Ibiza Nights...
- + 10 templates spéciaux — Halloween, NYE, Carnival, Grand Opening...

---

### ✏️ ONGLET ÉDITEUR

**Champs modifiables en temps réel :**
- Nom de l'événement (30 caractères max)
- Date et heure
- Lieu / Venue
- Nom du DJ / Artiste principal
- Artistes invités
- Prix d'entrée
- Texte VIP
- Réseaux sociaux
- Slogan / Texte secondaire

**Typographie :**
6 polices disponibles : Impact, Georgia, Arial Black, Trebuchet MS, Palatino, Courier New

**Couleurs du texte :**
6 couleurs prédéfinies + sélecteur couleur personnalisé

**Aperçu LIVE :**
Le flyer se met à jour automatiquement à chaque frappe.

---

### 📸 ONGLET IMAGE IA

**Workflow détourage :**
1. Cliquez sur la zone ou glissez-déposez votre photo
2. Cliquez **"Détourer IA"**
3. L'IA simule remove.bg en analysant les pixels
4. Ajustez : Luminosité / Contraste / Saturation / Flou
5. Activez les effets d'intégration (Ombre, Glow, Rim light...)
6. Cliquez **"Intégrer au Flyer"**

> 💡 Pour l'API remove.bg réelle, ajoutez votre clé API dans `main.js`:
> ```javascript
> const API_KEY = "votre_clé_remove_bg";
> ```

---

### 🎨 ONGLET STYLES

**8 Thèmes globaux (1 clic) :**
- Dark — Violet & Rose
- Neon — Vert & Magenta
- Gold — Or & Bronze  
- Pink — Rose Fuchsia
- Tropical — Vert & Corail
- Rouge — Rouge intense
- Bleu — Bleu électrique
- Light — Blanc & Or

**8 Effets visuels :**
Glow, Néon, Dégradé, Ombre texte, 3D Text, Grain, Scanlines, Holographique

**Styles d'arrière-plan :**
Uni, Dégradé, Radial glow, Mesh, Géométrique, Particules, Cityscape, Abstrait

---

### 📤 ONGLET EXPORT

**6 Formats d'export :**

| Format | Dimensions | Usage |
|--------|-----------|-------|
| PNG HD | 3000×5333px | Impression |
| JPG HD | 3000×5333px | Impression |
| PDF Print | A3/A4 | CMJN impression |
| Instagram Post | 1080×1080px | Réseaux sociaux |
| Story/Reel | 1080×1920px | Instagram/TikTok |
| Affiche A4 | 2480×3508px | Impression A4 |

**Résolutions : 72 / 150 / 300 DPI**
**Qualité : 80% / 90% / 100%**

---

### 📁 ONGLET PROJETS

**Sauvegarde :**
- Cliquez 💾 pour sauvegarder votre projet
- 20 projets max en mémoire locale
- Rechargez un projet sauvegardé en 1 clic

**Historique :**
- Toutes les modifications sont tracées automatiquement
- Boutons Annuler/Refaire disponibles

---

## 🔧 PERSONNALISATION AVANCÉE

### Ajouter un nouveau template

Dans `main.js`, ajoutez un objet à l'array `TEMPLATES` :

```javascript
{
  id: 51,                        // ID unique
  name: "MON TEMPLATE",          // Nom affiché
  cat: "party",                  // Catégorie
  style: "Style description",    // Description style
  badge: "NEW",                  // Badge optionnel
  bg: ["#color1", "#color2"],    // Couleurs bg [start, end]
  accent: "#F0B429",             // Couleur accent principale
  accent2: "#FF2D78",            // Couleur accent secondaire
  layout: "centered",            // Layout: centered/split/stacked/diagonal/raw
  desc: "Description",           // Description courte
  emoji: "🎉",                   // Emoji représentatif
}
```

### Connecter l'API remove.bg (Détourage réel)

Dans `main.js`, remplacez la fonction `simulateRemoveBg` :

```javascript
async function removeBackgroundReal(imageFile) {
  const formData = new FormData();
  formData.append("image_file", imageFile);
  formData.append("size", "auto");

  const response = await fetch("https://api.remove.bg/v1.0/removebg", {
    method: "POST",
    headers: { "X-Api-Key": "VOTRE_CLE_API" },
    body: formData,
  });

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
```

---

## 🎨 STRUCTURE DES TEMPLATES PHOTOSHOP

Chaque template crée un document PS avec ces calques :

```
📄 Document PS (3000×5333px, 300DPI, RGB)
├── 🎨 Background              ← Fond coloré/dégradé
├── 🌟 BG Effects              ← Effets glow, particules
├── 📐 Layout Shapes           ← Formes géométriques déco
│   ├── Circle 1
│   ├── Circle 2
│   └── Divider Line
├── 📝 Text Layers
│   ├── ✦ EVENT NAME           ← Titre principal
│   ├── ✦ DJ NAME              ← DJ/Artiste
│   ├── ✦ GUESTS               ← Artistes invités
│   ├── ✦ DATE                 ← Date & heure
│   ├── ✦ VENUE                ← Lieu
│   ├── ✦ PRICE                ← Prix
│   ├── ✦ VIP                  ← Texte VIP
│   └── ✦ SOCIAL               ← Réseaux sociaux
└── 🖼️ Photo Layer             ← Photo importée + détourage
```

---

## 🐛 DÉPANNAGE

**Le plugin ne s'affiche pas dans Photoshop :**
- Vérifiez que Photoshop est en version 23+
- Rechargez le plugin dans UXP Developer Tool
- Vérifiez le fichier manifest.json (JSON valide)

**L'aperçu live ne se met pas à jour :**
- Vérifiez que JavaScript est activé
- Rechargez la page du plugin (F5 dans UXP Dev Tool)

**Erreur "Aucun document actif" :**
- Ouvrez d'abord un document dans Photoshop
- Ou cliquez "Charger ce Template" pour créer un nouveau document

**Export ne fonctionne pas :**
- Permissions localFileSystem requises (manifest.json)
- Sélectionnez un dossier de destination valide

---

## 📞 SUPPORT & MISES À JOUR

Pour les mises à jour et ajout de templates :
- Modifiez l'array `TEMPLATES` dans `main.js`
- Ajoutez vos propres palettes de couleurs
- Personnalisez les effets canvas dans `renderLivePreview()`

---

## 📄 LICENCE

Plugin développé avec les technologies Adobe UXP.
Usage commercial autorisé pour usage personnel et professionnel.

---

*🎨 Flyer Studio Pro Generator v1.0 — Powered by Adobe UXP + HTML/CSS/JS*
