/* Stellar website scripts: hero, library wall, widgets and reveals. */
(() => {
    "use strict";

    const motion = document.documentElement.classList.contains("Motion");

    /* ---------- Games ---------- */
    // Art loads from each game's store and belongs to its owners.
    const STEAM = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps";
    const MICROSOFT = "https://store-images.s-microsoft.com/image";
    const steamCover = (id) => `${STEAM}/${id}/library_600x900.jpg`;
    const steamHero = (id) => `${STEAM}/${id}/library_hero.jpg`;

    const STEAM_GAMES = {
        "Cyberpunk 2077": 1091500,
        "Elden Ring": 1245620,
        "Red Dead Redemption 2": 1174180,
        "Baldur’s Gate 3": 1086940,
        "Helldivers 2": 553850,
        "Forza Horizon 5": 1551360,
        "Marvel Rivals": 2767030,
        "Counter-Strike 2": 730,
        "Hades II": 1145350,
        "Clair Obscur: Expedition 33": 1903340,
        "Monster Hunter Wilds": 2246340,
        "Hollow Knight": 367520,
        "Stardew Valley": 413150,
        "Rust": 252490,
        "Resident Evil 4": 2050650,
        "Hogwarts Legacy": 990080,
        "Split Fiction": 2001120,
        "Apex Legends": 1172470,
        "Hades": 1145360,
        "Balatro": 2379780,
        "Deep Rock Galactic": 548430,
        "Black Myth: Wukong": 2358720,
        "Terraria": 105600,
        "Portal 2": 620,
    };
    // Games whose cover isn't at Steam's usual address.
    const OTHER_COVERS = {
        "Fortnite": `${MICROSOFT}/apps.35107.70702278257994163.557d3957-ee83-46b3-8b3d-29aed65fd4dc.6dde1b42-173d-4ac7-a7bd-79fbddd312ae?w=600`,
        "Rocket League": `${MICROSOFT}/apps.57917.65187692735347017.cfcf06d0-506a-450c-833b-93f1ec288265.b7e566c6-e6c9-473e-bb7b-4f00cbbd00bc?w=600`,
        "Alan Wake 2": `${MICROSOFT}/apps.53207.14335040691238971.69596c0b-00e0-49eb-a6ce-2535ef602b5e.610aeb08-6b0a-45d5-86cc-107b90e66c80?w=600`,
        "Halo Infinite": `${MICROSOFT}/apps.21536.13727851868390641.c9cc5f66-aff8-406c-af6b-440838730be0.68796bde-cbf5-4eaa-a299-011417041da6?w=600`,
        "EA Sports FC 25": `${STEAM}/2669320/c5ddf022ee6adee9aa6a6a6e8cb9e1c8b8490022/library_600x900_2x.jpg`,
        "Rainbow Six Siege": `${MICROSOFT}/apps.29593.65170969132831011.a13a22f3-5325-489a-9982-552262e2f09b.5f13bce4-c8b9-4b07-abba-2b72a2037ee0?w=600`,
        "Assassin’s Creed Valhalla": `${MICROSOFT}/apps.1547.14585440003614248.9f7109bf-73f7-4bc7-ba61-1eeb006d905a.75930d81-6e85-436d-9b61-1279b8dd9b31?w=600`,
        "Diablo IV": `${STEAM}/2344520/94a971a57dbfc1a8d9ddcb3ec39cfd93e2418d23/library_capsule_2x.jpg`,
        "Valorant": `${MICROSOFT}/apps.43432.13898029070941789.b9070612-bb75-4081-8f05-4acaf8e47425.19aed1bf-e497-497c-8140-1e0c100cba49?w=600`,
        "League of Legends": `${MICROSOFT}/apps.18996.14127010465288187.f9de4a96-0ee4-4da3-bf66-d4132b38c599.caf661a7-e0b3-492d-b91b-63627e47283e?w=600`,
    };

    /** Fades a new image in over the old one, which stays until covered. */
    function setArt(box, url) {
        if (box.dataset.url === url) return;
        box.dataset.url = url;
        const img = new Image();
        img.alt = "";
        img.decoding = "async";
        img.referrerPolicy = "no-referrer";
        img.src = url;
        const place = () => {
            box.append(img);
            const old = [...box.querySelectorAll("img")].slice(0, -1);
            setTimeout(() => old.forEach((o) => o.remove()), 4200);
        };
        img.decode().then(place, place);
    }

    /** Returns a flag that is true while el is on screen. */
    function whileVisible(el) {
        const state = { on: false };
        new IntersectionObserver(([e]) => (state.on = e.isIntersecting)).observe(el);
        return state;
    }

    /* ---------- Rolling numbers ---------- */
    // Mirrors the app's RollingNumber.tsx; digits match from the right.
    const ROLL_MS = 560;
    const ROLL_STAGGER = 45;
    const ROLL_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
    // Spring easing with about 3% overshoot.
    const ROLL_SPRING = (() => {
        const zeta = 0.75;
        const w = 5.2 / zeta;
        const wd = w * Math.sqrt(1 - zeta * zeta);
        const pts = [];
        for (let i = 0; i <= 40; i++) {
            const t = i / 40;
            const x = 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
            pts.push(i === 40 ? "1" : x.toFixed(4));
        }
        return `linear(${pts.join(", ")})`;
    })();
    function roller(el) {
        el.classList.add("Roll");
        el.textContent = "";
        let slots = []; // right to left: { digit, col, face } or { char, col }
        let value = null;
        const numberOf = (text) => Number(text.replace(/[^\d]/g, "") || 0);
        const faceOf = (d) => {
            const f = document.createElement("span");
            f.className = "RollFace";
            f.textContent = String(d);
            return f;
        };
        const digitSlot = (d) => {
            const col = document.createElement("span");
            col.className = "RollCol";
            const size = document.createElement("span");
            size.className = "RollSize";
            size.textContent = "0";
            const face = faceOf(d);
            col.append(size, face);
            return { digit: d, col, face };
        };
        const charSlot = (c) => {
            const node = document.createElement("span");
            node.className = "RollChar";
            node.textContent = c;
            return { char: c, col: node };
        };
        const swap = (slot, d, dir, delay) => {
            const old = slot.face;
            const next = faceOf(d);
            slot.col.append(next);
            slot.face = next;
            slot.digit = d;
            const still = "translateY(0) rotateX(0deg)";
            const away = `translateY(${-dir * 105}%) rotateX(${dir * 35}deg)`;
            const from = `translateY(${dir * 105}%) rotateX(${-dir * 35}deg)`;
            const out = old.animate([{ transform: still, filter: "blur(0px)" }, { transform: away, filter: "blur(2.5px)" }], { duration: ROLL_MS * 0.8, delay, easing: ROLL_EASE, fill: "forwards" });
            const gone = () => old.remove();
            out.finished.then(gone, gone);
            next.animate([{ transform: from, filter: "blur(2.5px)" }, { transform: still, filter: "blur(0px)" }], { duration: ROLL_MS, delay, easing: ROLL_SPRING, fill: "backwards" });
        };

        return (text) => {
            const next = numberOf(text);
            const moving = motion && value !== null;
            const dir = value === null || next === value ? 1 : Math.sign(next - value);
            const fresh = [];
            el.setAttribute("aria-label", text);
            [...text].reverse().forEach((c, i) => {
                const prev = slots[i];
                const isDigit = c >= "0" && c <= "9";
                if (isDigit && prev && "digit" in prev) {
                    fresh.push(prev);
                    const d = +c;
                    if (d === prev.digit) return;
                    if (!moving) {
                        prev.face.textContent = c;
                        prev.digit = d;
                        return;
                    }
                    swap(prev, d, dir, i * ROLL_STAGGER);
                } else if (!isDigit && prev && prev.char === c) {
                    fresh.push(prev);
                } else if (isDigit) {
                    const slot = digitSlot(+c);
                    if (moving) slot.face.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ROLL_MS, delay: i * ROLL_STAGGER, easing: "ease-out", fill: "backwards" });
                    fresh.push(slot);
                } else {
                    fresh.push(charSlot(c));
                }
            });
            const wanted = fresh.map((s) => s.col).reverse();
            slots.forEach((s) => !wanted.includes(s.col) && s.col.remove());
            wanted.forEach((node, i) => {
                if (el.children[i] !== node) el.insertBefore(node, el.children[i] || null);
            });
            slots = fresh;
            value = next;
        };
    }

    /* ---------- Hero ---------- */
    const hero = document.querySelector("[data-hero]");
    if (hero) {
        // x, y, w place the figure on a 1440 by 900 picture; off skips a game.
        // at positions the background, shade darkens its left side, dark dims all of it.
        const CAST = [
            { id: "miles", x: 596.5, y: 144.4, w: 917.4, size: [1835, 1496], at: 62, shade: 0.25, dark: 0, kin: "spider", glow: true },
            { id: "re4", x: 624.3, y: -14, w: 915, size: [1815, 1920], at: 14, shade: 0.6, dark: 0, kin: "re", off: true },
            { id: "gta6", x: 655, y: 25.8, w: 826.7, size: [1653, 1748], at: 0, shade: 0.45, dark: 0.18 },
            { id: "gow", x: 511.7, y: 129.7, w: 1384.6, size: [2769, 1781], at: 45, shade: 0.45, dark: 0.12 },
            { id: "spider", x: 638.7, y: 86, w: 817.3, size: [1635, 1518], at: 57, shade: 0.3, dark: 0.08, kin: "spider" },
            { id: "re2", x: 561.9, y: 90.3, w: 971.6, size: [1679, 1359], at: 30, shade: 0.5, dark: 0.12, kin: "re", off: true },
            { id: "rdr2", x: 648.6, y: 16, w: 838.3, size: [1677, 1768], at: 69, shade: 0.35, dark: 0.15 },
            { id: "wukong", x: 552.7, y: 58.8, w: 1012.5, size: [1395, 1159], at: 59, shade: 0.4, dark: 0, off: true },
            { id: "cs2", x: 618, y: 118, w: 1039.7, size: [2079, 1584], at: 100, shade: 0.35, dark: 0.15 },
        ].filter((g) => !g.off);
        const STAY = 4200; // ms a game stays before the next change
        const backs = hero.querySelector("[data-backs]");
        const figures = hero.querySelector("[data-figures]");
        const pause = (ms) => new Promise((r) => setTimeout(r, ms));

        const seen = { on: true };
        new IntersectionObserver(([e]) => {
            seen.on = e.isIntersecting;
            hero.toggleAttribute("data-paused", !e.isIntersecting);
        }).observe(hero);

        /** Loads both pictures of a game. */
        const prepare = async (g) => {
            const back = document.createElement("div");
            back.className = "Back";
            back.dataset.game = g.id;
            back.style.cssText = `--at:${g.at}%;--shade:${g.shade};--dark:${g.dark}`;
            back.innerHTML = `<div class="BackArt"><img src="assets/heroes/${g.id}-back.webp" alt=""><img class="Soft" src="assets/heroes/${g.id}-soft.webp" alt=""></div>`;
            const figure = document.createElement("div");
            figure.className = "Figure";
            figure.dataset.game = g.id;
            figure.style.cssText = `--x:${g.x};--y:${g.y};--w:${g.w}`;
            figure.innerHTML = `${g.glow ? '<i class="FigureGlow"></i>' : ""}<img src="assets/heroes/${g.id}.webp" alt="" width="${g.size[0]}" height="${g.size[1]}">`;
            await Promise.all([back, figure].flatMap((el) => [...el.querySelectorAll("img")]).map((img) => img.decode()));
            return { g, back, figure };
        };

        /** Picks a random game, skipping recent ones and the current series. */
        const RECENT = Math.min(3, CAST.length - 2);
        let recent = [];
        try {
            recent = JSON.parse(sessionStorage.getItem("hero") || "[]");
        } catch {}
        const pick = () => {
            const now = CAST.find((g) => g.id === recent[0]);
            const fresh = CAST.filter((g) => !recent.includes(g.id));
            const apart = fresh.filter((g) => !now?.kin || g.kin !== now.kin);
            const from = apart.length ? apart : fresh.length ? fresh : CAST;
            const g = from[Math.floor(Math.random() * from.length)];
            recent = [g.id, ...recent].slice(0, RECENT);
            return g;
        };
        const remember = () => {
            try {
                sessionStorage.setItem("hero", JSON.stringify(recent));
            } catch {}
        };

        /** Adds a game almost invisible so the browser paints it early. */
        const stage = (to) => {
            to.back.style.opacity = to.figure.style.opacity = "0.001";
            backs.append(to.back);
            figures.append(to.figure);
        };

        const change = async (from, to) => {
            const soft = (game) => game.back.querySelector(".Soft");
            const play = (el, frames, delay, duration, easing) => el.animate(frames, { delay, duration, easing, fill: "both" });
            const EVEN = "cubic-bezier(0.45, 0, 0.55, 1)";
            const SETTLE = "cubic-bezier(0.16, 1, 0.3, 1)";
            // Focus pull: the character leaves, the next one comes into focus.
            play(from.figure, { opacity: [1, 0] }, 0, 520, EVEN);
            play(from.figure, { translate: ["0 0", "calc(var(--u) * -26) 0"], scale: [1, 1.015] }, 0, 620, "cubic-bezier(0.5, 0, 0.75, 0.6)");
            play(soft(from), { opacity: [0, 1] }, 60, 620, EVEN);
            // Soft into soft: only the colours change
            play(soft(to), { opacity: [1, 1] }, 0, 1, "linear");
            play(to.back, { opacity: [0.001, 1] }, 420, 820, EVEN);
            play(soft(to), { opacity: [1, 0] }, 980, 1000, EVEN);
            play(to.figure, { opacity: [0.001, 1] }, 900, 620, "cubic-bezier(0.3, 0, 0.5, 1)");
            const last = play(to.figure, { translate: ["calc(var(--u) * 64) 0", "0 0"], scale: [1.03, 1] }, 900, 1500, SETTLE);
            await last.finished;
            from.back.remove();
            from.figure.remove();
            [to.back, to.figure, soft(to)].forEach((el) => el.getAnimations().forEach((a) => a instanceof CSSAnimation || a.cancel()));
            to.back.style.opacity = to.figure.style.opacity = "";
        };

        (async () => {
            let first = null;
            for (let i = 0; !first && i < CAST.length; i++) first = await prepare(pick()).catch(() => null);
            if (!first) return;
            remember();
            first.back.classList.add("First");
            first.figure.classList.add("First");
            backs.replaceChildren(first.back);
            figures.replaceChildren(first.figure);
            let on = first;
            // With Reduce motion on, the first game stays.
            while (motion && CAST.length > 1) {
                const ready = prepare(pick()).then((to) => (stage(to), to)).catch(() => null);
                // Time only counts while the hero is visible.
                for (let t = 0; t < STAY; t += 100) {
                    await pause(100);
                    if (document.hidden || !seen.on) t -= 100;
                }
                const to = await ready;
                if (!to) continue;
                remember();
                await change(on, to);
                on = to;
            }
        })();
    }

    /* ---------- Library wall ---------- */
    const wall = document.querySelector("[data-wall]");
    if (wall) {
        // Ten covers per column reach past the wall edges at every point of the drift.
        const PER = 10;
        // Odd column count keeps the middle one centred; a column and gap take 188px.
        const fit = () => Math.max(innerWidth < 700 ? 7 : 11, Math.ceil((Math.min(innerWidth, 3840) * 1.6) / 188) | 1);
        // The library plus extra Steam covers, so games rarely repeat.
        const POOL = [
            ...Object.values(STEAM_GAMES).map(steamCover),
            ...Object.values(OTHER_COVERS),
            ...[
                292030, 814380, 1850570, 1627720, 1716740, 1623730, 892970, 526870, 1172620, 1426210, 2215430, 1593500,
                1151640, 782330, 504230, 570, 1085660, 268910, 1057090, 632470, 1687950, 1817230, 1888160, 1364780,
                1966720, 264710, 275850, 427520, 1092790, 753640, 1817070, 1888930, 2357570, 2694490, 1794680, 2073850,
            ].map(steamCover),
        ];
        // Fixed shuffle: the same wall on every visit.
        const noise = (n) => {
            n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
            n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
            return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
        };
        // Each column avoids covers its near neighbours use, then the least shown.
        const placed = new Map();
        const uses = new Array(POOL.length).fill(0);
        const AWAY = { 1: 1000, 2: 1000, 3: 60, 4: 30, 5: 10 };
        const pick = (c) => {
            const near = new Map();
            for (const [d, cost] of Object.entries(AWAY))
                for (const side of [-1, 1])
                    for (const i of placed.get(c + side * d) || []) near.set(i, Math.max(near.get(i) || 0, cost));
            const list = [];
            for (let r = 0; r < PER; r++) {
                let best = -1;
                let score = Infinity;
                POOL.forEach((_, i) => {
                    if (list.includes(i)) return;
                    const s = uses[i] + (near.get(i) || 0) + noise(c * 977 + r * 131 + i * 7919 + 1e6);
                    if (s < score) [best, score] = [i, s];
                });
                list.push(best);
                uses[best]++;
            }
            placed.set(c, list);
            return list;
        };
        const wrap = (n, k) => ((n % k) + k) % k;
        const col = (c) => {
            // Loaded eagerly: the browser can't tell which tilted covers are visible.
            const cover = (i) => `<div class="Cover"><img src="${POOL[i]}" alt="" decoding="async" referrerpolicy="no-referrer"></div>`;
            const list = pick(c);
            // Doubled so the column loops without a seam.
            return `<div class="Col" style="--speed:${133 + wrap(c, 3) * 27};--dir:${wrap(c, 2) ? "reverse" : "normal"}">${[...list, ...list].map(cover).join("")}</div>`;
        };
        wall.innerHTML = `<div class="WallPlane"></div>`;
        const plane = wall.firstElementChild;
        // Columns count out from the middle so neighbours run opposite ways.
        let reach = -1;
        const build = () => {
            const want = (fit() - 1) / 2;
            if (want <= reach) return;
            let left = "";
            let right = "";
            for (let c = reach + 1; c <= want; c++) {
                if (c === 0) {
                    right += col(0);
                    continue;
                }
                left = col(-c) + left;
                right += col(c);
            }
            plane.insertAdjacentHTML("afterbegin", left);
            plane.insertAdjacentHTML("beforeend", right);
            reach = want;
        };
        build();
        addEventListener("resize", build);
        new IntersectionObserver(([e]) => plane.toggleAttribute("data-paused", !e.isIntersecting)).observe(wall);
    }

    /* ---------- Widgets ---------- */
    // Performance: sample frame rate readings.
    const bars = document.querySelector("[data-bars]");
    if (bars) {
        const N = 36;
        const STEP = 850; // ms between readings
        const GAP = 4;
        const fpsOut = document.querySelector("[data-fps]");
        const cpu = document.querySelector("[data-cpu]");
        const gpu = document.querySelector("[data-gpu]");
        const ram = document.querySelector("[data-ram]");
        let fps = 144;
        const reading = () => {
            fps += (144 - fps) * 0.35 + (Math.random() - 0.5) * 9;
            if (Math.random() < 0.06) fps -= 18 + Math.random() * 14;
            return (fps = Math.max(96, Math.min(165, fps)));
        };
        // One extra bar waits past the right edge.
        const samples = Array.from({ length: N + 1 }, reading);
        const track = document.createElement("div");
        track.className = "BarsTrack";
        track.innerHTML = samples.map((_, i) => `<span style="--i:${i}"></span>`).join("");
        bars.append(track);
        const spans = [...track.children];
        // 90 fps is the floor and 165 the top, so a dip reads as a dip.
        const draw = () => spans.forEach((s, i) => s.style.setProperty("--v", (0.12 + ((samples[i] - 90) / 75) * 0.88).toFixed(3)));
        let slot = 0;
        const size = () => {
            slot = (bars.clientWidth + GAP) / N;
            track.style.setProperty("--slot", `${slot}px`);
        };
        size();
        addEventListener("resize", size);
        draw();
        const seen = whileVisible(bars);
        if (motion) {
            let t = 0;
            let last = performance.now();
            const frame = (now) => {
                const dt = Math.min(64, now - last);
                last = now;
                if (seen.on && !document.hidden) {
                    t += dt;
                    if (t >= STEP) {
                        t -= STEP;
                        samples.push(reading());
                        samples.shift();
                        draw();
                        fpsOut.textContent = String(Math.round(fps));
                        cpu.textContent = `${Math.round(34 + Math.random() * 9)}%`;
                        gpu.textContent = `${Math.round(88 + Math.random() * 8)}%`;
                        ram.textContent = `${(9 + Math.random() * 0.4).toFixed(1)} GB`;
                    }
                    track.style.translate = `${(-(t / STEP) * slot).toFixed(2)}px 0`;
                }
                requestAnimationFrame(frame);
            };
            requestAnimationFrame(frame);
        }
    }

    // Playtime: sample numbers as one smooth curve.
    const curve = document.querySelector("[data-curve]");
    if (curve) {
        const days = [1.1, 0.6, 1.4, 0.8, 2.2, 3.1, 1.2, 0.7, 1.5, 0.9, 1.8, 2.6, 3.4, 1.0, 0.8, 1.3, 2.0, 1.1, 2.4, 2.9, 4.6, 1.6, 0.9, 1.2, 2.1, 1.4, 1.9, 2.7];
        const W = 320;
        const H = 120;
        const max = Math.max(...days);
        const pts = days.map((v, i) => [(i / (days.length - 1)) * W, H - 8 - (v / max) * (H - 22)]);
        let d = `M${pts[0][0]} ${pts[0][1]}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i - 1] || pts[i];
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const p3 = pts[i + 2] || p2;
            d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
        }
        curve.setAttribute("d", d);
        document.querySelector("[data-curve-area]").setAttribute("d", `${d} L${W} ${H} L0 ${H} Z`);
        const peak = pts[days.indexOf(max)];
        const dot = document.querySelector("[data-curve-dot]");
        dot.setAttribute("cx", peak[0].toFixed(1));
        dot.setAttribute("cy", peak[1].toFixed(1));
    }

    // Always in view: a running session clock.
    const clock = document.querySelector("[data-clock]");
    if (clock) {
        const tick = roller(clock);
        let seconds = 72 * 60 + 4;
        const show = () => {
            const h = Math.floor(seconds / 3600);
            const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
            const s = String(seconds % 60).padStart(2, "0");
            tick(`${h}:${m}:${s}`);
        };
        show();
        if (motion)
            setInterval(() => {
                seconds += 1;
                show();
            }, 1000);
    }

    // Downloads: sample progress, speed and time left.
    const bar = document.querySelector("[data-dl-bar]");
    if (bar && motion) {
        const pctOut = roller(document.querySelector("[data-dl-pct]"));
        const speedOut = document.querySelector("[data-dl-speed]");
        const leftOut = document.querySelector("[data-dl-left]");
        let p = 0.62;
        const seen = whileVisible(bar);
        setInterval(() => {
            if (document.hidden || !seen.on) return;
            const speed = 44 + Math.random() * 9;
            p = p >= 0.995 ? 0.4 : Math.min(1, p + 0.004 + Math.random() * 0.003);
            bar.style.setProperty("--p", p.toFixed(3));
            pctOut(`${Math.floor(p * 100)}%`);
            speedOut.textContent = `${speed.toFixed(1)} MB/s`;
            const minutes = Math.max(1, Math.round((1 - p) * 16));
            leftOut.textContent = `About ${minutes} minute${minutes === 1 ? "" : "s"} left`;
        }, 1000);
    }

    /* ---------- Download backdrop ---------- */
    const closing = document.querySelector("[data-closing]");
    if (closing) {
        const heroes = ["Red Dead Redemption 2", "Baldur’s Gate 3", "Helldivers 2", "Forza Horizon 5", "Marvel Rivals", "Counter-Strike 2"].map((title) => steamHero(STEAM_GAMES[title]));
        let n = 0;
        let started = false;
        new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting || started) return;
            started = true;
            setArt(closing, heroes[0]);
            if (motion) setInterval(() => !document.hidden && setArt(closing, heroes[++n % heroes.length]), 7000);
        }, { rootMargin: "200px 0px" }).observe(closing);
    }

    /* ---------- Reveals ---------- */
    const revealed = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("In");
                revealed.unobserve(entry.target);
            });
        },
        { threshold: 0.2 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => revealed.observe(el));

    document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));
})();
