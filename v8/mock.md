# `v8` Page Wireframe Mock (`mock.md`)

Structural layout mock for **Laptop (`1280×800` / `1440×900`)** and **Mobile (`390×844`)** before building `v8/`.

---

## 1. Laptop / Desktop Layout (`>= 960px`, Max Width `1280px`)

### Top Header (Sticky `64px` height, `backdrop-filter: blur(12px)`)
```text
+----------------------------------------------------------------------------------+
| (•) Aman Saxena [hidden until scrolled]      Work  Projects  Stack  Background  [Open Resume PDF] |
+----------------------------------------------------------------------------------+
```

### Section 1: Hero (`padding-block: 112px 72px`, single calm focal block)
```text
+----------------------------------------------------------------------------------+
| Aman Saxena · Software Engineer at GE Healthcare · M.Engg. CS, BITS Pilani · BLR |
|                                                                                  |
| Building software across medical imaging,                                        |
| distributed systems, and AI.                                                     |
|                                                                                  |
| Full Stack Software Engineer with 3+ years at GE Healthcare—shipping Windows     |
| and Linux imaging services, self-service developer portals, and local-first      |
| software.                                                                        |
|                                                                                  |
| [ Open Resume PDF ]   [ Resume Summary ]     Copy Email · GitHub                 |
+----------------------------------------------------------------------------------+
```

### Section 2: Work Experience + Live 3D Clinical Lab (`#work`, single interactive workspace)
```text
+----------------------------------------------------------------------------------+
| WORK EXPERIENCE                                                                  |
| [ 01 Ultrasound ]  [ 02 PET-CT ]  [ 03 CT Security ]  [ 04 LUMOS ]              |
+----------------------------------------------------------------------------------+
| +--------------------------------------+  +------------------------------------+ |
| | GE Healthcare · Edge-to-Cloud        |  | 3D MODALITY // ULTRASOUND          | |
| | Ultrasound Cloud Platform            |  |                                    | |
| | Windows Services · COM · .NET / C++  |  |      [ Interactive 3D Canvas ]     | |
| |                                      |  |                                    | |
| | Core Windows services, COM APIs, and |  |                                    | |
| | distributed state-machine...         |  |                                    | |
| |                                      |  |                                    | |
| | 30+ Repos · Async Uploads · 3 Teams  |  | [ Open 3D Lab ]                    | |
| | [C++] [C#] [.NET] [GitLab] [Python]  |  +------------------------------------+ |
| |                                      |                                         |
| | [ View Case Study ]                  |                                         |
| +--------------------------------------+                                         |
+----------------------------------------------------------------------------------+
```

### Section 3: Part-Time Projects (`#projects`, clean 2×2 grid — zero hidden items)
```text
+----------------------------------------------------------------------------------+
| PART-TIME PROJECTS                                                               |
| Solving everyday problems across local-first mobile, AI agents, and dev tools.   |
+--------------------------------------+  +----------------------------------------+
| SpendZen                             |  | AgentPet (Customized)                  |
| 0 Bytes outbound telemetry           |  | Dual-engine Swift 6 + Rust/Tauri 2     |
| Local-first Android SMS/UPI tracker  |  | Ambient multi-agent desktop companion  |
| [Kotlin] [Jetpack Compose] [Android] |  | [Swift] [Rust] [Tauri] [TypeScript]    |
| [ View Case Study ]  GitHub · Deck   |  | [ View Case Study ]  GitHub            |
+--------------------------------------+  +----------------------------------------+
| LogViewer                            |  | Health Exchange & Cancer ML            |
| 100k+ Lines at 60 FPS                |  | 95% SVM classification accuracy        |
| Virtualized log inspector + VS Code  |  | P2P Socket secp256k1 + ML benchmarks   |
| [TypeScript] [React]                 |  | [Python] [Flask] [JavaScript]          |
| [ View Case Study ]  GitHub          |  | [ View Case Study ]                    |
+--------------------------------------+  +----------------------------------------+
```

### Section 4: Technical Stack (`#stack`, 2-col interactive workspace)
```text
+----------------------------------------------------------------------------------+
| TECHNICAL STACK                                                                  |
| +--------------------------+  +------------------------------------------------+ |
| | [> 01 OS & Environments] |  | OS & Environments                              | |
| |   02 Languages & Apps    |  | Production medical consoles running SLES 15... | |
| |   03 Data & Storage      |  | [Linux] [Windows] [Docker] [Nginx]             | |
| |   04 DevOps & CI/CD      |  | Applied in: Ultrasound · PET-CT · Pulse Point  | |
| |   05 AI & Workflows      |  | [ View Case Study ]                            | |
| +--------------------------+  +------------------------------------------------+ |
+----------------------------------------------------------------------------------+
```

### Section 5: Philosophy, EEDP & Background (`#background`, unboxed 1px hairline layout)
```text
+----------------------------------------------------------------------------------+
| ENGINEERING PHILOSOPHY                                                           |
| Curiosity drives the architecture.                                               |
| -------------------------------------------------------------------------------- |
| 01  Understanding systems beyond surface behavior ...                            |
| 02  Exploring across technical disciplines ...                                   |
| 03  Building practical, privacy-first solutions ...                              |
| 04  Automating repetitive workflows ...                                          |
| 05  Measuring whether the work actually helped ...                               |
+----------------------------------------------------------------------------------+
| EEDP & RECOGNITION                                                               |
| EEDP Graduate · Ultra Hack Special Mention · 2nd Runner-Up · GE Tech Mela 2025   |
+----------------------------------------------------------------------------------+
| EXPERIENCE & EDUCATION                                                           |
| 08/2023 – Present   Software Engineer, GE Healthcare (Bengaluru)                 |
| 02/2023 – 07/2023   Software Intern, GE Healthcare                               |
| 2021 – 2023         M.Engg. Computer Science, BITS Pilani (8.7 CGPA)             |
| 2016 – 2020         B.Tech. CS & Technology, SRM Institute                       |
+----------------------------------------------------------------------------------+
```

### Section 6: Contact & Footer (`#contact`)
```text
+----------------------------------------------------------------------------------+
| Open to AI Engineer, Forward-Deployed Engineer, Senior Full-Stack & Lead roles.  |
| [ Open Resume PDF ]  [ Copy Email ]  Send Email                                  |
| -------------------------------------------------------------------------------- |
| Bengaluru, India · GitHub (@aman2saxena) · GitHub (@amansaxna)                   |
| Resume Summary · 3D Asset Licenses · Pause 3D Motion                             |
+----------------------------------------------------------------------------------+
```

---

## 2. Mobile Layout (`390×844`, `< 960px`, Single Responsive DOM)

```text
+-----------------------------------+
| Aman Saxena [on scroll]   [Menu ≡]|  (44x44px touch target)
+-----------------------------------+
| Aman Saxena · Software Engineer   |
| GE Healthcare · BITS Pilani · BLR |
|                                   |
| Building software across medical  |
| imaging, distributed systems, AI. |
|                                   |
| [       Open Resume PDF         ] |  (44px min height, full-width)
| [        Resume Summary         ] |
| Copy Email · GitHub               |
+-----------------------------------+
| WORK EXPERIENCE                   |
| [01 Ultrasound][02 PET-CT][03 CT] |  (scrollable pill strip, 44px height)
| +-------------------------------+ |
| | [   Interactive 3D Canvas   ] | |  (touch-action: none, Open 3D Lab)
| | Ultrasound Cloud Platform     | |
| | 30+ Repos · Async · 3 Teams   | |
| | [ View Case Study ]           | |
| +-------------------------------+ |
+-----------------------------------+
| PART-TIME PROJECTS                |  (1-col vertical stack of same DOM cards)
| [ SpendZen ]                      |
| [ AgentPet ]                      |
| [ LogViewer ]                     |
| [ Health Exchange & Cancer ML ]   |
+-----------------------------------+
| TECHNICAL STACK                   |  (Same tablist stacks above detail panel)
| [OS][Languages][Data][CI/CD][AI]  |
| [ Active Layer Detail + Chips ]   |
+-----------------------------------+
| PHILOSOPHY, EEDP & BACKGROUND     |  (Clean 1-col unboxed hairline rows)
+-----------------------------------+
| CONTACT & FOOTER                  |  (44x44px buttons, single-col stack)
+-----------------------------------+
```
