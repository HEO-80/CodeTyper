<div align="center">

<br/>

<img src="img/CodetyperFront1.png" alt="CodeTyper Banner" width="100%" style="border-radius: 12px;" />

<br/>
<br/>

# &gt;_ CodeTyper

### Learn syntax with your fingers, not just your eyes.

A typing practice app for developers — write real code character by character,  
with **live semantic highlighting** that shows you exactly what each token means  
as you type it: keyword, variable, class, string, function, and more.

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16.x-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38bdf8?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2024-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-c792ea?style=for-the-badge)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-codetyper--eight.vercel.app-00c7b7?style=for-the-badge&logo=vercel&logoColor=white)](https://codetyper-eight.vercel.app)

<br/>

</div>

---

<div align="center">

## ✨ What is CodeTyper?

<img src="img/CodetyperFront-use.png" alt="CodeTyper Practice Screen" width="90%" />

## 🔄 How it works

<img src="img/codetyper flujo de programa.png" alt="CodeTyper Practice Screen2" width="90%" />

## ⚙️ Technical Flow

<img src="img/codetyper programin flow.jpg" alt="CodeTyper Practice Screen3" width="90%" />
<img src="img/codetyper-flow.svg" alt="CodeTyper Practice Screen4" width="90%" />
</div>

Most typing trainers give you *words*. CodeTyper gives you **real code**.  
As you type, every character you complete lights up with its **semantic color** — just like your IDE — so your brain starts associating muscle memory with code structure automatically.

<br/>

<div align="center">

<img src="img/CodetyperFront1-code-proyect.png" alt="CodeTyper Practice Screen" width="90%" />

<br/>
<br/>

</div>

---

<div align="center">

## 🚀 Features

</div>

- **⌨️ Code-first typing trainer** — practice real, useful snippets, not toy examples
- **🎨 Live semantic highlighting** — colors update in real time as you type: keywords, strings, classes, functions, operators...
- **❌ Error detection** — wrong character? It flashes red and waits. Each position counts as one error at most
- **⏭️ Tab to skip** — stuck on a character? Tab fills it in. Skips are counted, and above 10% the exercise gets no grade and is not saved
- **📊 Session metrics** — CPM, accuracy percentage, total errors, and time
- **🏆 Grading system** — get rated S / A / B / C / D based on your accuracy
- **💻 Two practice modes** — an editor view with structure and keyboard panels, and a terminal view
- **🗂️ 10 programming languages** — JavaScript, TypeScript, Python, SQL, Solidity, Java, C#, PowerShell, Bash and Cloud, from beginner to advanced
- **🌍 13 human languages** — English, French, German, Portuguese, Romanian, Italian, Japanese, Czech, Chinese, Russian, Greek, Korean and Ukrainian, from A1 to C2 plus exam texts, with Spanish translations
- **📄 Your own text** — paste it, or import a TXT, Word or PDF file
- **💬 English comments** — optional comments above the most recognizable lines of code
- **🔊 Dictation** — the browser reads each line aloud as you reach it
- **🎧 Sound** — mechanical keyboard sounds, background music and rain
- **👤 Accounts** — sign in with Google or email to save your sessions and follow your progress by language
- **⚙️ Settings** — dark and light themes, font, size, cursor, accent color and line numbers
- **`>_` Floating terminal** — press `Alt + T` to browse and launch any snippet with commands

---

<div align="center">

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) with App Router |
| UI Library | [React 19](https://react.dev/) with React Compiler |
| Styling | CSS files with custom properties, and [Tailwind CSS 4](https://tailwindcss.com/) |
| Tokenizer | Custom hand-written semantic tokenizer |
| Fonts | [JetBrains Mono](https://www.jetbrains.com/lp/mono/) and Syne, via `next/font` |
| State | React Hooks and Context |
| Authentication | [NextAuth.js 4](https://next-auth.js.org/) (Google and email/password) |
| Persistence | [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) for sessions and progress; the browser keeps preferences and your own texts |
| File import | [Mammoth](https://github.com/mwilliamson/mammoth.js) (Word) and [PDF.js](https://mozilla.github.io/pdf.js/) (PDF) |
| Speech | Web Speech API |

</div>

---

<div align="center">

## 🎨 Semantic Color Reference

| Token Type | Color | Examples |
|---|---|---|
| 🟣 Keyword | `#c792ea` | `class`, `function`, `return`, `if` |
| 🟡 Class name | `#ffcb6b` | `Animal`, `Usuario`, `MyComponent` |
| 🔵 Identifier / Variable | `#82aaff` | `nombre`, `data`, `response` |
| 🟠 String | `#f78c6c` | `"hello"`, `'world'`, `` `template` `` |
| 🟢 Number | `#f78c6c` | `42`, `3.14`, `0xFF` |
| 🩵 Operator / Type | `#89ddff` | `===`, `=>`, `number`, `boolean` |
| ⬜ Comment | `#6c8692` | `// comment`, `# comment` |
| ⚪ Punctuation | `#89ddff` | `{`, `}`, `;`, `(`, `)` |

</div>

---

<div align="center">

## 📦 Getting Started

</div>

```bash
# 1. Clone the repository
git clone https://github.com/HEO-80/CodeTyper.git
cd CodeTyper/codetyper

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Accounts and saved progress need a `.env.local` file inside `codetyper/`. You can practice without it.

```bash
MONGODB_URI=           # MongoDB connection string
NEXTAUTH_SECRET=       # Any long random string
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=      # Only for Google sign-in
GOOGLE_CLIENT_SECRET=
```

Open [http://localhost:3000](http://localhost:3000) in your browser and start typing.
Or try the **[live demo →](https://codetyper-eight.vercel.app)** directly.

---

<div align="center">

## 📁 Project Structure

</div>

```
CodeTyper/
├── codetyper/                  # Next.js app
│   ├── public/                 # Sounds and sharing image
│   └── src/
│       ├── app/                # Pages, layout, error screen and API routes
│       │   ├── api/            # Authentication and stats
│       │   ├── instrucciones/  # Guides
│       │   └── practice/       # Terminal practice page
│       ├── components/
│       │   ├── screens/        # Menu, practice, terminal mode, results, settings
│       │   └── ui/             # Navbar, panels, floating terminal, keyboard
│       ├── data/               # Snippets, guides, audio tracks and settings
│       ├── hooks/              # Speech and code structure
│       └── lib/                # Tokenizer, metrics, progress phases, database
├── img/                        # Screenshots and diagrams
├── LICENSE
└── README.md
```

---

<div align="center">

## 🗺️ Roadmap

</div>

- [x] 30+ snippets across all languages
- [x] Dark / light theme toggle
- [x] Import your own text or code to practice
- [x] Keyboard sound effects
- [x] Voice dictation
- [x] Human languages
- [ ] Rust, Go, C++ support
- [ ] Dictation voices for Greek, Korean and Ukrainian
- [ ] Daily streak tracking
- [ ] Global leaderboard
- [ ] Line-by-line mode for long snippets
- [ ] Interface in other languages, starting with English

---

<div align="center">

## ⚠️ Known limitations

</div>

- **Mobile** — CodeTyper is designed for a physical keyboard and a desktop-size screen
- **Screen readers** — the practice screen is not adapted to them
- **Native Japanese, Chinese and Korean input** — input method editors (IME) are not supported. Japanese and Chinese texts are romanized; Korean texts use Hangul, so they cannot be typed properly yet
- **Catalogue loading** — all snippets load together instead of in parts
- **Interface language** — most of the interface is in Spanish

---

<div align="center">

## 🤝 Contributing

Contributions, issues and feature requests are welcome!  
Feel free to open a [pull request](../../pulls) or file an [issue](../../issues).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<br/>

Made with ⌨️ and ☕ by a developer who got tired of forgetting syntax

<br/>

</div>
