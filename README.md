# Learn Chemistry 3D

Plataforma interativa de aprendizado de química em 3D no navegador, inspirada na experiência do *Learn Arduino*.

## O que já está pronto nesta versão (v2)
- **Arquitetura Next.js (App Router) + TypeScript + Tailwind CSS**
- **Motor 3D em React Three Fiber + Drei** (`Stage3D`, `Hotspot3D`, `SceneRegistry`)
- **Estado global em Zustand** (`useLabStore.ts`) com salvamento de progresso no `localStorage` e validação automática de desafios
- **Lição 1 — Conheça o Átomo (`AtomScene.tsx`)**: controle de prótons, nêutrons, elétrons e camadas eletrônicas com atualização ao vivo
- **Lição 5 — Misture Cores e pH (`BeakerPhScene.tsx` + `phEngine.ts`)**: béquer 3D com conta-gotas animado, 3 indicadores químicos e escala visual de pH (0–14)
- **Lição 9 — Aperte o Gás (`GasPistonScene.tsx` + `gasEngine.ts`)**: cilindro 3D com pistão móvel, colisões de partículas em tempo real e cálculo ao vivo via PV = nRT
- **Painel de Controles dinâmico (`ControlPanel.tsx`)** e **Monitor de Laboratório (`LabMonitor.tsx`)**

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.
