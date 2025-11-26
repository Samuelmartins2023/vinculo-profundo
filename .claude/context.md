# Vinculo Profundo - Context Document

## Vision del Proyecto

**Vinculo Profundo** es una plataforma SaaS que conecta profesionales senior con empresas que buscan mentoria, consultoria y expertise especializado. A diferencia de plataformas tradicionales de freelancing o networking, nos enfocamos en crear relaciones de largo plazo basadas en confianza, expertise verificado y compatibilidad cultural.

## Problema que Resuelve

### Para Profesionales Senior
- **Monetizacion de expertise**: Dificultad para monetizar anos de experiencia fuera del empleo tradicional
- **Flexibilidad limitada**: Falta de opciones para trabajo remoto flexible con impacto real
- **Matching ineficiente**: Plataformas genericas que no entienden la profundidad de su expertise
- **Relaciones superficiales**: Proyectos cortos sin oportunidad de generar impacto duradero

### Para Empresas
- **Contratacion costosa**: Hiring de seniors full-time es caro y rigido
- **Gap de expertise**: Necesidad puntual de conocimiento especializado sin justificar contratacion
- **Tiempo de onboarding**: Procesos largos para incorporar talento temporal
- **Riesgo de calidad**: Dificultad para verificar expertise real antes de contratar

## Target de Usuario

### Profesionales (Supply Side)
- **Demografia**: 35-55 anos, 10+ anos de experiencia
- **Roles**: CTOs, Engineering Managers, Product Leaders, Senior Architects
- **Tech stack**: Modernos (React, Node.js, Cloud, AI/ML)
- **Motivacion**: Flexibilidad, impacto, networking, ingresos complementarios
- **Ubicacion**: Global, preferencia por mercados LATAM y Espana

### Empresas (Demand Side)
- **Tamano**: Startups Serie A-C, empresas mid-market (50-500 empleados)
- **Necesidades**: Mentoria tecnica, code reviews, arquitectura, estrategia de producto
- **Industrias**: Tech, fintech, healthtech, e-commerce
- **Budget**: $50-200/hora para expertise senior
- **Ubicacion**: Global, con foco en mercados de habla hispana

## Modelo de Negocio

### Tier Gratuito (Free)
- Perfil basico
- 1 conexion activa maxima
- Mensajeria limitada (5 mensajes/mes)
- Sin verificacion de expertise
- **Objetivo**: Adquisicion y proof of concept

### Tier Professional ($29/mes)
- Perfil completo con portfolio
- 5 conexiones activas
- Mensajeria ilimitada
- Verificacion basica (LinkedIn, GitHub)
- Aparicion en busquedas
- **Target**: Profesionales que quieren probar la plataforma

### Tier Expert ($99/mes)
- Todo lo de Professional +
- Conexiones ilimitadas
- Verificacion completa de expertise
- Badge de "Verified Expert"
- Prioridad en matching
- Analytics de perfil
- Sesiones grabadas y transcripciones
- **Target**: Profesionales serios sobre monetizacion

### Revenue Streams
1. **Suscripciones mensuales**: Ingresos recurrentes predecibles
2. **Transaction fee** (futuro): 10-15% de pagos entre usuarios
3. **Premium features** (futuro): Background checks, seguros, facturacion

### Metricas Clave
- **MRR** (Monthly Recurring Revenue)
- **CAC** (Customer Acquisition Cost)
- **LTV** (Lifetime Value)
- **Churn rate** por tier
- **Time to first connection**
- **Active connections per user**

## Stack Tecnologico

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: React Context + Hooks
- **Forms**: React Hook Form + Zod
- **Iconografia**: Lucide React

### Backend
- **Framework**: Next.js API Routes (Server Actions)
- **Autenticacion**: NextAuth.js + Firebase Auth
- **Database**: Firestore (NoSQL)
- **Storage**: Firebase Storage
- **Serverless**: Vercel Edge Functions

### Pagos
- **Provider**: Stripe
- **Productos**: Suscripciones recurrentes
- **Webhooks**: Stripe webhooks para sincronizacion

### Infraestructura
- **Hosting**: Vercel (Edge Network)
- **CDN**: Vercel Edge Network
- **Monitoring**: Vercel Analytics
- **Error Tracking**: TBD (Sentry recomendado)

### DevOps
- **CI/CD**: Vercel Git Integration
- **Testing**: Vitest + React Testing Library (futuro)
- **Linting**: ESLint + Prettier
- **Type Checking**: TypeScript strict

## Principios de Diseno

### 1. Trust First
- Verificacion robusta de identidad y expertise
- Sistema de reviews transparente
- Badges y certificaciones visibles
- Historial inmutable de interacciones

### 2. Professional Experience
- UI minimalista, enfocada en contenido
- Sin distracciones o gamificacion innecesaria
- Lenguaje profesional y directo
- Respeto por el tiempo del usuario

### 3. Quality over Quantity
- Matching cuidadoso sobre volumen
- Preferencia por relaciones de largo plazo
- Curado manual de perfiles (fase inicial)
- Filtros de calidad sobre metricas de vanidad

### 4. Privacy & Security
- Datos minimos necesarios
- Control granular de privacidad
- No venta de datos a terceros
- Cumplimiento GDPR desde dia 1

### 5. Performance
- Core Web Vitals optimizados
- SSR para SEO y velocidad
- Edge rendering donde sea posible
- Progressive enhancement

## Arquitectura de Informacion

### User Journey - Profesional
1. **Discovery**: Landing page con propuesta de valor clara
2. **Signup**: OAuth con Google, perfil basico
3. **Onboarding**: Wizard de 3 pasos (expertise, experiencia, disponibilidad)
4. **Profile Building**: Portfolio, skills, rate, calendario
5. **Matching**: Algoritmo propone conexiones basadas en fit
6. **Connection**: Mensajeria, video calls, documentos compartidos
7. **Monetization**: Upgrade a tier pago para desbloquear features

### User Journey - Empresa
1. **Discovery**: SEO content, case studies
2. **Search**: Busqueda avanzada por skills, experiencia, industria
3. **Review**: Perfiles detallados con portfolio y reviews
4. **Contact**: Request connection con propuesta
5. **Negotiation**: Scope, rate, timeline
6. **Engagement**: Trabajo colaborativo en plataforma
7. **Review**: Dejar feedback al finalizar

## Competitive Advantage

1. **Niche Focus**: Solo expertise senior tech, no generalistas
2. **Quality Curation**: Aprobacion manual de perfiles en fase inicial
3. **Long-term Relationships**: Incentivos para colaboraciones continuas
4. **Cultural Fit**: Matching basado en valores y estilo de trabajo
5. **Transparent Pricing**: Rates publicos, sin subastas o race to bottom

## Success Metrics (6 meses)

- 500 profesionales registrados
- 50 empresas activas
- 100 conexiones exitosas
- $10K MRR
- 15% conversion Free -> Paid
- <5% churn mensual
- 4.5+ rating promedio

## Risks & Mitigation

### Chicken-and-Egg Problem
- **Risk**: No hay profesionales sin empresas, no hay empresas sin profesionales
- **Mitigation**: Onboarding manual, invitations-only, content marketing

### Quality Control
- **Risk**: Perfiles fake o low-quality
- **Mitigation**: Verificacion multi-nivel, manual approval, reviews

### Competition
- **Risk**: LinkedIn, Toptal, Upwork tienen ventaja
- **Mitigation**: Niche focus, mejor UX, pricing transparente

### Scalability
- **Risk**: Modelo manual no escala
- **Mitigation**: Automatizacion progresiva, ML para matching (futuro)

## Roadmap (High-Level)

### Phase 1 - MVP (Mes 1-2)
- Auth + Profiles
- Search basica
- Messaging
- Stripe integration

### Phase 2 - Growth (Mes 3-4)
- Matching algorithm
- Reviews system
- Analytics dashboard
- SEO optimization

### Phase 3 - Scale (Mes 5-6)
- Video calls integration
- Project management tools
- Mobile responsive
- API publica

## Technical Decisions

### Why Next.js 14?
- SSR para SEO critico
- API Routes para simplicidad
- Edge runtime para performance global
- Great DX con TypeScript

### Why Firestore?
- Escalabilidad automatica
- Real-time capabilities
- Offline support
- Free tier generoso

### Why Stripe?
- Lider en suscripciones
- Excelente DX
- Compliance built-in
- International support

### Why Vercel?
- Zero-config deployment
- Edge network global
- Great integration con Next.js
- Analytics incluido

## Team & Roles

- **Product**: Define features, prioriza roadmap
- **Design**: UI/UX, branding, design system
- **Engineering**: Full-stack development, infra
- **Growth**: Marketing, SEO, community

(Claude Code asiste en Engineering y Design System)
