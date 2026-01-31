# 🏔️ Climbing Gym Management System "Boulderownia"

ℹ️ Note: The application interface and documentation are currently available only in Polish.

Projekt - system zarządzania boulderownią. Aplikacja full-stack do obsługi karnetów, użytkowników i zakupów w siłowni wspinaczkowej.

## 📸 Podgląd aplikacji

<p align="center">
  <img src="screenshots/home.png" alt="Strona główna" width="800"/>
</p>

<p align="center">
  <img src="screenshots/admin.png" alt="Panel administratora" width="800"/>
</p>

## ✨ Funkcjonalności

- **Zarządzanie użytkownikami** - rejestracja, logowanie, profile
- **Zarządzanie karnetami** - tworzenie, edycja, aktywacja/deaktywacja
- **System zakupów** - śledzenie zakupów karnetów i ich ważności
- **Panel admina** - pełny CRUD dla wszystkich zasobów
- **Role użytkowników** - admin i zwykły użytkownik z różnymi uprawnieniami

## 🛠️ Tech Stack

### Backend

- **Node.js + Express** - serwer API
- **SQLite** (better-sqlite3) - baza danych
- **JWT** - autentykacja
- **bcryptjs** - hashowanie haseł
- **validator** - walidacja danych

### Frontend

- **React 19** + React Router - framework
- **Vite** - build tool
- **Axios** - komunikacja z API
- **CSS** - własne style

## 📁 Struktura projektu

```
climbing-gym-manager/
├── backend/              # API serwer
│   ├── controllers/      # Logika biznesowa
│   ├── db/              # Baza danych + seed
│   ├── middleware/      # Autentykacja
│   ├── routes/          # Endpointy API
│   └── server.js        # Główny plik serwera
├── frontend/            # React app
│   └── src/
│       ├── components/  # Komponenty (Header, Footer, etc.)
│       ├── context/     # Auth context
│       ├── pages/       # Strony aplikacji
│       └── styles/      # CSS
├── screenshots/          # Dokumentacja wizualna projektu (zdjęcia do README)
└── README.md
```

## 🚀 Jak uruchomić?

### Wymagania

- Node.js (v18+)
- npm

### Backend

1. Wejdź do folderu backend:

```bash
cd backend
```

2. Zainstaluj zależności:

```bash
npm install
```

3. Stwórz plik `.env` (skopiuj z `.env.example`):

```bash
PORT=8000
DB_PATH=database.db
JWT_SECRET=twoj-secret-klucz-tutaj
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

4. Uruchom serwer:

```bash
npm start
# lub
node server.js
```

Serwer działa na `http://localhost:8000`

### Frontend

1. Wejdź do folderu frontend:

```bash
cd frontend
```

2. Zainstaluj zależności:

```bash
npm install
```

3. (Opcjonalnie) Jeśli chcesz zmienić URL API, stwórz `.env`:

```bash
VITE_API_URL=http://localhost:8000/api
```

4. Uruchom dev server:

```bash
npm run dev
```

Frontend działa na `http://localhost:5173`

## ⚙️ Zmienne środowiskowe

### Backend (.env)

- `PORT` - port serwera (domyślnie 8000)
- `DB_PATH` - ścieżka do bazy SQLite (domyślnie database.db)
- `JWT_SECRET` - sekretny klucz do JWT (zmień w produkcji!)
- `CORS_ORIGIN` - dozwolone źródło CORS (domyślnie http://localhost:5173)
- `NODE_ENV` - środowisko (development/production)

## 📡 API Endpoints

### Autentykacja

- `POST /api/auth/register` - rejestracja
- `POST /api/auth/login` - logowanie
- `GET /api/auth/me` - dane zalogowanego użytkownika

### Użytkownicy (tylko admin)

- `GET /api/users` - lista użytkowników (z paginacją)
- `GET /api/users/:id` - dane użytkownika
- `POST /api/users` - dodaj użytkownika
- `PUT /api/users/:id` - edytuj użytkownika
- `DELETE /api/users/:id` - usuń użytkownika
- `GET /api/users/me/profile` - mój profil (z aktywnym karnetem)
- `PUT /api/users/me/password` - zmiana hasła

### Karnety

- `GET /api/passes` - lista karnetów (z paginacją)
- `GET /api/passes/active` - tylko aktywne karnety
- `GET /api/passes/:id` - dane karnetu
- `POST /api/passes` - dodaj karnet (admin)
- `PUT /api/passes/:id` - edytuj karnet (admin)
- `DELETE /api/passes/:id` - usuń karnet (admin)

### Zakupy

- `GET /api/purchases` - lista zakupów (admin, z paginacją)
- `GET /api/purchases/:id` - dane zakupu
- `POST /api/purchases` - dodaj zakup (użytkownik wybierany przez email)
- `PUT /api/purchases/:id` - edytuj zakup
- `DELETE /api/purchases/:id` - usuń zakup (admin)

## 🔑 Domyślne konta testowe

Baza jest automatycznie wypełniana danymi testowymi:

- **Admin**: `admin@boulderownia.pl` / `admin123`
- **User**: `jan.kowalski@gmail.com` / `user123`

**Uwaga**: Zmień te dane przed wdrożeniem na produkcję!

## ✅ Walidacja

- **Email** - poprawny format emaila
- **Hasło** - minimum 6 znaków
- **Imię/Nazwisko** - 2-50 znaków, tylko litery, spacje i myślniki
- **Cena karnetu** - >= 0
- **Czas trwania** - dodatnia liczba całkowita

## 🔒 Bezpieczeństwo

- Hasła hashowane (bcryptjs)
- Autentykacja JWT
- Role-based access control
- Walidacja po stronie frontendu i backendu
- Ochrona przed SQL injection (parametryzowane zapytania)
- CORS skonfigurowany

## 💻 Development

### Linting

```bash
# Frontend
cd frontend
npm run lint
```

### Build dla produkcji

**Backend:**

```bash
cd backend
# Ustaw NODE_ENV=production w .env
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
# Pliki w folderze dist/
```

## 💡 Możliwe ulepszenia

- Testy jednostkowe
- Rate limiting
- Docker setup
- Migracja na TypeScript, PostgreSQL, PrismaORM
- Dodanie opcji języków

## 📝 Uwagi

- Baza danych (`database.db`) tworzy się automatycznie przy pierwszym uruchomieniu
- Pamiętaj o silnym `JWT_SECRET` w produkcji!

## ✍️ Autor

Wiktor Rybakowski
