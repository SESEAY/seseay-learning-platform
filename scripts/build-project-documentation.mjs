import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';

// Reads source files without connecting to running services.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'docs/arquitectura');
const require = createRequire(path.join(root, 'tmp/documentation-tools/package.json'));
const { instance } = require('@viz-js/viz');
await fs.mkdir(path.join(out, 'imagenes'), { recursive: true });
await fs.mkdir(path.join(out, 'fuentes'), { recursive: true });
const read = p => fs.readFile(path.join(root, p), 'utf8');
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const q = s => JSON.stringify(s);
const palette = { blue: '#eaf2fc', green: '#eaf6ef', gold: '#fff4dc', purple: '#f1ecfb', gray: '#f2f5f9', red: '#fff0eb' };
const node = (id, title, lines = [], color = 'blue') => `${id} [fillcolor="${palette[color]}" label=${q([title, ...lines].join('\n'))}];`;
const edge = (a,b,label='',extra='') => `${a} -> ${b} [label=${q(label)} ${extra}];`;
const group = (id,title,body) => `subgraph cluster_${id} { label=${q(title)}; color="#bccadb"; style="rounded"; bgcolor="#fbfcfe"; ${body} }`;
const diagrams = [];
function add(id,title,subtitle,body,dir='TB',note='Fuente: código y documentación del repositorio · 26 nov 2026') {
  diagrams.push({id,title,subtitle,note,dot:`digraph G { graph [rankdir=${dir}, bgcolor="transparent", pad="0.35", nodesep="0.5", ranksep="0.65", fontname="Arial", fontsize=18, compound=true]; node [shape=box, style="rounded,filled", color="#9db0c8", penwidth=1.2, fontname="Arial", fontsize=17, margin="0.22,0.15", fontcolor="#18324f"]; edge [color="#667d99", fontcolor="#435974", fontname="Arial", fontsize=13, arrowsize=0.8]; ${body} }`});
}

add('01-vista-general','SESEAY · Arquitectura del sistema','Vista lógica de componentes y responsabilidades',
  node('people','Personas usuarias',['Administración · docencia · participantes'],'gray')+
  node('ui','Frontend React 19',['React Router · Tailwind CSS','Vite · AuthContext · PlatformContext'])+
  node('api','API REST · Node.js / Express 5',['/api · JSON · puerto 4000','Autenticación · permisos · validación'])+
  node('services','Servicios de aplicación',['Cursos y audiencias · progreso','Evaluación · certificados · marca'],'green')+
  node('orm','Prisma ORM 6',['Consultas · transacciones · migraciones'],'green')+
  node('db','PostgreSQL 17',['Identidad local · sesiones · aprendizaje','Configuración y archivos institucionales'],'gold')+
  node('auth','Proveedor de identidad',['bcrypt · JWT firmado','Recuperación de contraseña por SMTP'],'purple')+
  node('external','Contenido externo',['YouTube · enlaces · contenido embebido'],'gray')+
  edge('people','ui','Navegador')+edge('ui','api','fetch · credentials: include')+edge('api','services')+edge('services','orm')+edge('orm','db','SQL')+edge('api','auth','Autenticación local')+edge('ui','external','Según la actividad'));

add('02-docker-desarrollo','Entorno de desarrollo · Docker Compose','Configuración del repositorio; no implica que los servicios estén ejecutándose',
  node('browser','Navegador',['localhost'],'gray')+
  group('docker','Red Docker Compose',node('web','Frontend · Vite',['Puerto contenedor 3000'])+node('api','Backend · Express',['Puerto contenedor 4000','Inicio: migraciones → seed → servidor'],'green')+node('db','PostgreSQL 17 Alpine',['5432 · volumen postgres_data'],'gold')+node('mail','Mailpit',['SMTP :1025 · buzón web :8025'],'purple')+node('pg','pgAdmin 4',['Web :80 · volumen pgadmin_data'],'gray')+edge('api','db','Prisma / SQL')+edge('api','mail','Correo de recuperación')+edge('pg','db','Administración'))+
  edge('browser','web','localhost:3000')+edge('browser','api','localhost:4000/api')+edge('browser','mail','localhost:8025')+edge('browser','pg','localhost:5050'), 'TB',
  'Fuente: docker-compose.yml · Puertos mostrados por defecto; pueden cambiar mediante variables');

add('03-docker-produccion','Alternativa de producción · VM con Docker','Topología disponible en docker-compose.prod.yml; despliegue no comprobado',
  node('browser','Navegador',['Dominio público'],'gray')+
  group('vm','Máquina virtual · Docker Compose',node('caddy','Caddy 2.8',['Entrada pública :80 / :443','HTTPS · certificados ACME'])+node('web','Nginx · frontend',['React compilado · puerto interno 80'])+node('api','Express · backend',['Puerto interno 4000'],'green')+node('db','PostgreSQL 17',['Puerto interno 5432','Volumen persistente postgres_data'],'gold')+node('pg','pgAdmin opcional',['Perfil tools · host :5050'],'gray')+edge('caddy','web','Resto de rutas')+edge('caddy','api','/api/* y /health')+edge('api','db','Prisma / SQL')+edge('pg','db','Administración'))+
  node('smtp','Proveedor SMTP',['Recuperación en modo local'],'purple')+edge('browser','caddy','HTTPS :443')+edge('api','smtp','SMTP configurado'),'TB',
  'Fuentes: docker-compose.prod.yml y deploy/Caddyfile · pgAdmin publica puerto solo al habilitar tools');

add('04-api-componentes','API REST · Capas y módulos','Monolito modular Express: los grupos de rutas comparten el mismo proceso',
  node('client','Cliente React',['frontend/src/lib/api.js','fetch + cookie de sesión'])+
  node('entry','Entrada Express',['Helmet → verificación de origen → CORS','JSON (8 MB) → cookies → logs'])+
  node('gate','/api · enforcePermissions',['Excepciones públicas explícitas','requireAuth → permiso por método y ruta'],'purple')+
  group('routes','Routers /api',node('r1','Identidad y gobierno',['/auth · /users · /roles','/organizations'])+node('r2','Contenido y acceso',['/courses · /blocks · /topics','/activities · /enrollments'])+node('r3','Seguimiento y operación',['/progress · /grades · /certificates','/reports · /settings']))+
  node('logic','Handlers y servicios',['Zod · permisos y alcance sobre recursos','learning · course-access · certificate','session · settings · brand-assets'],'green')+
  node('prisma','Prisma → PostgreSQL',['Datos persistentes · transacciones'],'gold')+
  node('error','Respuesta y errores',['JSON / archivos / redirecciones según ruta','notFound → errorHandler'],'gray')+
  edge('client','entry','HTTP / HTTPS')+edge('entry','gate')+edge('gate','r1')+edge('gate','r2')+edge('gate','r3')+edge('r1','logic')+edge('r2','logic')+edge('r3','logic')+edge('logic','prisma')+edge('logic','error'),'TB',
  'Fuentes: backend/src/app.js, routes/index.js, middleware/permissions.js y services/');

add('05-autenticacion-sesiones','Autenticación y sesiones','Acceso local y autorización por recurso',
  node('register','Registro autorizado',['AuthorizedEmail → User','Rol y organización asignados previamente'])+
  node('login','Inicio de sesión',['Correo + contraseña','Límite de intentos · bcrypt · cuenta activa'])+
  node('session','Sesión propia',['Session en PostgreSQL + JWT firmado','Cookie HttpOnly · SameSite=Lax','Secure en producción · límite por usuario'],'gold')+
  node('auth','Cada petición protegida',['Firma y vencimiento del JWT','Session vigente y no revocada','User activo + rol y organización actuales'],'green')+
  node('permissions','Permiso y alcance',['Permiso según método y ruta','OWN / ORGANIZATION / GLOBAL','Audiencia y condiciones del recurso'],'purple')+
  node('resource','Operación autorizada',['Handler → servicios → Prisma'],'green')+
  node('reset','Recuperación de contraseña',['SMTP + PasswordToken','Hash del token · vencimiento · un solo uso'],'gray')+
  node('revoke','Revocación',['Logout / cambio de contraseña','Desactivación de cuenta'],'gray')+
  edge('register','login')+edge('login','session','Credenciales válidas')+edge('session','auth','Cookie de sesión')+edge('auth','permissions')+edge('permissions','resource')+edge('login','reset','Contraseña olvidada')+edge('reset','revoke')+edge('resource','revoke','Cierre de sesión'),'TB',
  'Fuentes: routes/auth.routes.js, middleware/auth.js, middleware/permissions.js y lib/permissions.js');

add('06-aprendizaje-certificacion','Aprendizaje · Desde el curso hasta el certificado','Flujo funcional resumido; la API comprueba permisos y audiencia en cada operación',
  node('author','Autoría del curso',['Course → CourseBlock → Topic → Activity','Audiencia: rol, organización o usuarios'])+
  node('publish','Publicación y catálogo',['Curso PUBLISHED + audiencia autorizada'])+
  node('enroll','Inscripción',['Enrollment + CourseProgress','ActivityProgress: primera AVAILABLE; resto LOCKED'],'gold')+
  node('activity','Participación',['Tiempo de lectura · reproducción de video','Confirmaciones · módulos · respuestas'],'green')+
  node('attempt','Intento de evaluación',['ActivityAttempt · número de intento'],'gold')+
  node('auto','Calificación automática',['Cuestionarios y ejercicios compatibles'],'green')+
  node('manual','Revisión docente',['Entregas pendientes de revisión'],'purple')+
  node('grade','Resultados y progreso',['Grade + ActivityProgress + CourseProgress','Desbloqueo secuencial · nota final'],'gold')+
  node('check','Requisitos para emitir',['Progreso 100 % + aprobado','Nota mínima + plantilla configurada','Certificado previo no revocado'],'green')+
  node('cert','Certificado',['Una emisión por Enrollment','Datos y plantilla conservados como snapshot'],'gold')+
  node('public','Verificación pública',['/api/certificates/verify/:certificateId','Consulta del certificado y su estado'],'gray')+
  edge('author','publish')+edge('publish','enroll')+edge('enroll','activity')+edge('activity','attempt','Si requiere respuestas')+edge('attempt','auto','Ejercicios automáticos')+edge('attempt','manual','Revisión requerida')+edge('auto','grade')+edge('manual','grade')+edge('activity','grade','Contenido completado')+edge('grade','activity','Siguiente actividad', 'style=dashed constraint=false')+edge('grade','check','Curso completado')+edge('check','cert','Solicitud de emisión')+edge('cert','public'),'TB',
  'Fuentes: services/learning.service.js, certificate.service.js y routes/progress.routes.js');

// Read Prisma structurally. Only scalar fields and explicit owning relations are emitted.
const schema = await read('backend/prisma/schema.prisma');
const models = [...schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)].map(([,name,body]) => ({name,body}));
const names = new Set(models.map(m=>m.name));
for (const m of models) {
  m.fields = m.body.split('\n').map(s=>s.trim()).filter(s=>s && !s.startsWith('@@') && !s.startsWith('//')).map(line=> {
    const [,name,type,attrs=''] = line.match(/^(\w+)\s+(\S+)(.*)$/) || [];
    return { name,type,attrs,line };
  }).filter(f=>f.name);
  m.scalar = m.fields.filter(f=>!names.has(f.type.replace(/[?\[\]]/g,'')));
  m.constraints = m.body.split('\n').map(s=>s.trim()).filter(s=>s.startsWith('@@'));
  m.relations = m.fields.filter(f=>f.attrs.includes('fields:')).map(f=>({
    child:m.name, parent:f.type.replace('?',''), optional:f.type.endsWith('?'),
    field:f.name, fk:f.attrs.match(/fields:\s*\[([^\]]+)\]/)[1],
    ref:f.attrs.match(/references:\s*\[([^\]]+)\]/)[1],
    deletion:f.attrs.match(/onDelete:\s*(\w+)/)?.[1] || 'predeterminado Prisma',
  }));
}
const relations = models.flatMap(m=>m.relations);
for(const r of relations) {
  const m = models.find(m=>m.name===r.child);
  r.unique = m.scalar.find(f=>f.name===r.fk)?.attrs.includes('@unique') || false;
}
function erNode(m,detail=false) {
  const fields = detail ? m.scalar : m.scalar.filter(f=>f.attrs.includes('@id') || f.attrs.includes('@unique') || m.relations.some(r=>r.fk===f.name));
  const pks = m.constraints.find(s=>s.startsWith('@@id'))?.match(/\[([^\]]+)\]/)?.[1].split(',').map(s=>s.trim()) || [];
  const rows=fields.map(f=> {
    const flags = [f.attrs.includes('@id') || pks.includes(f.name) ? 'PK' : '', m.relations.some(r=>r.fk===f.name) ? 'FK' : '', f.attrs.includes('@unique') ? 'UQ' : ''].filter(Boolean).join(' ');
    return `<TR><TD ALIGN="LEFT"><FONT COLOR="#687d95">${flags || '&#160;'}</FONT></TD><TD ALIGN="LEFT">${esc(f.name)}</TD><TD ALIGN="LEFT"><FONT COLOR="#546b85">${esc(f.type)}</FONT></TD></TR>`;
  }).join('');
  const constraints = detail ? m.constraints.map(c=>`<TR><TD COLSPAN="3" ALIGN="LEFT"><FONT POINT-SIZE="11" COLOR="#546b85">${esc(c)}</FONT></TD></TR>`).join('') : '';
  return `${m.name} [shape=plain label=<<TABLE BORDER="1" COLOR="#9eb2c9" CELLBORDER="0" CELLSPACING="0" CELLPADDING="7" BGCOLOR="white"><TR><TD COLSPAN="3" BGCOLOR="#eaf2fc"><B>${m.name}</B></TD></TR>${rows}${constraints}</TABLE>>];`;
}
function er(id,title,selection,detail,subtitle) {
  const picked=models.filter(m=>selection.includes(m.name));
  const rels=relations.filter(r=>selection.includes(r.child) && selection.includes(r.parent));
  add(id,title,subtitle,picked.map(m=>erNode(m,detail)).join('\n')+rels.map(r=>edge(r.parent,r.child,`${r.fk}  [${r.optional?'0..1':'1'} : ${r.unique?'0..1':'0..N'}]`)).join('\n'),'TB',
    'Fuente: backend/prisma/schema.prisma · Flecha: padre → hijo · ? nullable · PK primaria · FK foránea · UQ única');
}
er('07-base-datos-general','Base de datos · Modelo relacional completo',[...names],false,`${models.length} modelos · ${relations.length} relaciones explícitas · claves principales, únicas y foráneas`);
er('08-base-datos-identidad','Base de datos · Identidad y control de acceso',['Organization','Role','User','AuthorizedEmail','Session','PasswordToken'],true,'Campos escalares completos · relaciones incluidas únicamente entre las entidades mostradas');
er('09-base-datos-contenido','Base de datos · Cursos, contenido y audiencia',['Course','CourseAccessUser','CourseBlock','Topic','Activity'],true,'Referencias a User, Role, Organization y CertificateTemplate visibles como FK; relaciones en la vista general');
er('10-base-datos-aprendizaje','Base de datos · Inscripciones, progreso y evaluación',['Enrollment','ActivityProgress','CourseProgress','ActivityAttempt','Grade'],true,'Referencias externas a User, Course, Activity y Organization detalladas en la vista general');
er('11-base-datos-certificados-marca','Base de datos · Certificados e identidad visual',['Certificate','CertificateTemplate','PlatformSettings','BrandAsset'],true,'Sin FK entre estas cuatro tablas · las referencias externas se muestran en el modelo general');

add('12-operacion-y-entrega','Validación y entrega del proyecto','Regresión automática y despliegue de referencia con Docker Compose',
  node('git','Cambios de código',['Push / Pull request / merge_group','O ejecución manual'],'gray')+
  node('audit','Auditoría de dependencias',['npm audit: raíz, backend y frontend'])+
  node('checks','Validaciones y regresión',['Backend · unitarias · API','Lint + build · migraciones Prisma','E2E: Chromium · Firefox · WebKit'])+
  node('docker','Despliegue de referencia',['Construir Docker Compose de producción','Caddy HTTPS · aislamiento de puertos','Pruebas Playwright de despliegue'])+
  node('results','Evidencias de pruebas',['Logs · cobertura · reportes','Artefactos de GitHub Actions'],'gold')+
  node('publish','Publicación en servidor',['Configurar dominio y variables','Construir y arrancar Compose','Verificar salud y acceso funcional'],'green')+
  edge('git','audit')+edge('git','checks')+edge('git','docker')+edge('checks','results')+edge('docker','results')+edge('results','publish','Procedimiento manual documentado'),'TB',
  'Fuentes: .github/workflows/regression.yml, docker-compose.prod.yml y README.md');

// Exact method/path catalog extracted from router declarations, preserving source locations.
const mounts = {auth:'auth',users:'users',roles:'roles',organizations:'organizations',courses:'courses',blocks:'blocks',topics:'topics',activities:'activities',enrollments:'enrollments',progress:'progress',grades:'grades',certificates:'certificates',reports:'reports',settings:'settings'};
const endpoints=[];
for (const [file,mount] of Object.entries(mounts)) {
  const src=await read(`backend/src/routes/${file}.routes.js`);
  for(const match of src.matchAll(/router\.(get|post|put|patch|delete)\(\s*["']([^"']+)["']/g)) {
    endpoints.push({method:match[1].toUpperCase(),url:`/api/${mount}${match[2]==='/'?'':match[2]}`,source:`backend/src/routes/${file}.routes.js`,line:src.slice(0,match.index).split('\n').length});
  }
}
const appSource = await read('backend/src/app.js');
endpoints.unshift({method:'GET',url:'/health',source:'backend/src/app.js',line:appSource.slice(0,appSource.indexOf('app.get("/health"')).split('\n').length});
endpoints.sort((a,b)=>a.url.localeCompare(b.url)||a.method.localeCompare(b.method));
await fs.writeFile(path.join(out,'api-rutas.json'),JSON.stringify(endpoints,null,2)+'\n');
await fs.writeFile(path.join(out,'API.md'),`# Catálogo de la API SESEAY\n\nExtraído del código el 26 de noviembre de 2026. ${endpoints.length} operaciones HTTP declaradas; no es una especificación OpenAPI ni una prueba de disponibilidad.\n\nLa API usa JSON salvo archivos y redirecciones OAuth. El frontend envía cookies con \`credentials: include\`; el middleware también admite Bearer. Los permisos por método/ruta están en [permissions.js](../../backend/src/middleware/permissions.js); los handlers comprueban además alcance, audiencia y condiciones del recurso.\n\nGET públicos: \`/health\`, \`/api/settings/public\`, \`/api/settings/assets/:id\`, \`/api/certificates/verify/:certificateId\` y su sufijo \`/image\`. Registro, login y recuperación locales son públicos con límites de intentos. Las demás operaciones requieren sesión; revisar condiciones específicas en su código.\n\nLos cuerpos, filtros, respuestas y validaciones exactas están en cada handler; este inventario no inventa contratos a partir de los nombres.\n\n| Método | Ruta | Implementación |\n|---|---|---|\n${endpoints.map(e=>`| ${e.method} | \`${e.url}\` | [${path.basename(e.source)}:${e.line}](../../${e.source}#L${e.line}) |`).join('\n')}\n`);

let dictionary=`# Diccionario de datos SESEAY\n\nFuente: [schema.prisma](../../backend/prisma/schema.prisma), 26 de noviembre de 2026. ${models.length} modelos y ${relations.length} relaciones explícitas. Esquema del código; no se consultó una base de datos en ejecución.\n\nLas listas de relaciones inversas de Prisma no son columnas. \`?\` indica nullable; \`String[]\` es un arreglo. Las anotaciones conservan los tipos nativos, valores predeterminados y restricciones del código. PostgreSQL almacena \`Json\` como JSONB y \`Bytes\` como bytea mediante Prisma.\n\n`;
for(const m of models) {
  dictionary+=`## ${m.name}\n\n| Columna | Tipo Prisma | Anotaciones |\n|---|---|---|\n${m.scalar.map(f=>`| ${f.name} | \`${f.type}\` | ${f.attrs.trim()?`\`${f.attrs.trim()}\``:'—'} |`).join('\n')}\n\n${m.constraints.length?'Restricciones de tabla:\n\n'+m.constraints.map(c=>`- \`${c}\``).join('\n')+'\n\n':''}`;
  if(m.relations.length) dictionary+=`Relaciones declaradas:\n\n| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |\n|---|---|---|---|---|\n${m.relations.map(r=>`| ${r.fk} | ${r.parent}.${r.ref} | ${r.optional?'0..1':'1'} | ${r.unique?'0..1':'0..N'} | ${r.deletion} |`).join('\n')}\n\n`;
}
dictionary+='## Enumeraciones\n\n'+[...schema.matchAll(/^enum (\w+) \{([\s\S]*?)^\}/gm)].map(([,name,body])=>`- **${name}**: ${body.trim().split(/\s+/).map(v=>'`'+v+'`').join(', ')}.`).join('\n')+'\n\n## Referencias sin clave foránea\n\n`PlatformSettings.branding` y los campos JSON de contenido, módulos y snapshots pueden contener referencias a archivos/URLs. Estas referencias no son FK: `BrandAsset` y `PlatformSettings` no tienen relaciones Prisma declaradas. Los módulos de actividades compuestas viven dentro de `Activity.content`; no existe una tabla Module. `Certificate.templateSnapshot` conserva la plantilla emitida sin una FK hacia CertificateTemplate.\n';
await fs.writeFile(path.join(out,'BASE-DE-DATOS.md'),dictionary);
await fs.writeFile(path.join(out,'fuentes/base-datos.mmd'),'erDiagram\n'+relations.map(r=>`  ${r.parent} ${r.optional?'|o':'||'}--${r.unique?'o|':'o{'} ${r.child} : "${r.fk}"`).join('\n')+'\n');

const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  const page=await browser.newPage();
  for(const d of diagrams) {
    await fs.writeFile(path.join(out,'fuentes',d.id+'.dot'),d.dot+'\n');
    const viz = await instance();
    let inner=viz.renderString(d.dot,{format:'svg',engine:'dot'});
    const bounds=inner.match(/viewBox="0\.00 0\.00 ([\d.]+) ([\d.]+)"/);
    if(!bounds) throw new Error('No SVG viewbox: '+d.id);
    let gw=Number(bounds[1]),gh=Number(bounds[2]);
    const w=Math.max(1200,gw+80),h=gh+210;
    inner=inner.slice(inner.indexOf('<svg')).replace(/<svg[^>]+>/,`<svg x="${(w-gw)/2}" y="145" width="${gw}" height="${gh}" viewBox="0 0 ${gw} ${gh}">`);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#fff"/><rect width="12" height="95" x="35" y="28" rx="4" fill="#1f4e79"/><text x="66" y="62" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#18324f">${esc(d.title)}</text><text x="66" y="98" font-family="Arial,sans-serif" font-size="17" fill="#546b85">${esc(d.subtitle)}</text><line x1="35" y1="128" x2="${w-35}" y2="128" stroke="#d8e1ec"/>${inner}<text x="35" y="${h-24}" font-family="Arial,sans-serif" font-size="13" fill="#546b85">${esc(d.note)}</text></svg>`;
    await fs.writeFile(path.join(out,'imagenes',d.id+'.svg'),svg);
    const scale=Math.min(2,3200/w);
    await page.setViewportSize({width:Math.ceil(w*scale),height:Math.ceil(h*scale)});
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.locator('body > svg').evaluate((el, scale)=>{el.style.width=el.width.baseVal.value*scale+'px'; el.style.height=el.height.baseVal.value*scale+'px';},scale);
    await page.locator('body > svg').screenshot({path:path.join(out,'imagenes',d.id+'.png')});
    console.log(`${d.id}: ${Math.ceil(w*scale)} x ${Math.ceil(h*scale)}`);
  }
} finally {await browser.close();}

const readme=`# SESEAY · Documentación de arquitectura\n\nPreparada el **26 de noviembre de 2026** a partir del código de este repositorio.\n\nLa plataforma usa React, una API modular Node.js / Express, Prisma y PostgreSQL. Docker Compose define el entorno de desarrollo y una configuración de producción con Caddy y Nginx. Los diagramas describen la implementación disponible; no se verificó un servidor en ejecución.\n\n## Contenido\n\n- [Galería visual](galeria.html): ${diagrams.length} diagramas en PNG y SVG.\n- [Catálogo de API](API.md): ${endpoints.length} operaciones con referencias a handlers.\n- [Diccionario de datos](BASE-DE-DATOS.md): ${models.length} modelos y ${relations.length} relaciones, columnas, tipos, índices, restricciones y enumeraciones.\n- [Inventario de API JSON](api-rutas.json).\n- [Fuentes editables](fuentes/): Graphviz DOT y modelo relacional Mermaid.\n\n## Diagramas\n\nPNG para insertar en documentos; SVG para escalar o editar.\n\n${diagrams.map(d=>`### ${d.title}\n\n${d.subtitle}.\n\n[PNG](imagenes/${d.id}.png) · [SVG](imagenes/${d.id}.svg) · [Fuente DOT](fuentes/${d.id}.dot)\n\n![${d.title}](imagenes/${d.id}.png)`).join('\n\n')}\n\n## Interpretación del modelo de datos\n\nLas flechas van del padre al hijo. Cada etiqueta muestra la FK y la cardinalidad \`[padres por hijo : hijos por padre]\`. Por ejemplo, \`[1 : 0..N]\` significa que cada hijo requiere un padre y el padre admite cero o muchos hijos. \`[0..1 : 0..1]\` identifica una FK opcional y única. La vista general incluye todas las relaciones declaradas; los detalles por dominio incluyen las relaciones internas y conservan las FK externas como columnas.\n\nLos detalles incluyen los campos escalares y las restricciones de tabla. El diccionario conserva valores predeterminados y onDelete. Las relaciones inversas de Prisma no son columnas. Las tablas sin FK declaradas se muestran aisladas.\n\n## Implementación\n\n- API modular Express con reglas en middleware, handlers y servicios.\n- Contraseñas con bcrypt, JWT y sesiones revocables en PostgreSQL; los permisos se consultan en cada petición protegida.\n- Archivos institucionales en PostgreSQL mediante BrandAsset.\n- Producción de referencia: Caddy HTTPS → Nginx / Express; PostgreSQL en la red interna de Docker.\n- CI de regresión y validación de Compose; publicación manual en servidor.\n- Documentación basada en el código; no se consultaron secretos ni bases de datos en ejecución.\n\n## Reproducir las imágenes\n\nDesde la raíz, con Playwright y Chrome instalados:\n\n\`\`\`powershell\nnpm install --prefix tmp/documentation-tools --no-audit --no-fund --package-lock=false @viz-js/viz\nnode scripts/build-project-documentation.mjs\n\`\`\`\n\nLas rutas y Prisma se extraen automáticamente. Los diagramas de componentes y flujos requieren revisión editorial cuando cambie la implementación.\n`;
await fs.writeFile(path.join(out,'README.md'),readme);
await fs.writeFile(path.join(out,'galeria.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SESEAY · Arquitectura</title><style>body{font:16px/1.6 system-ui,sans-serif;background:#f2f5f9;color:#18324f;margin:0}main{max-width:1500px;margin:auto;padding:40px 28px}h1{font-size:38px;margin:0}.notice{background:#fff4dc;padding:18px 24px;border-left:5px solid #ae792d;border-radius:8px}nav{display:flex;gap:20px;flex-wrap:wrap;margin:24px 0}a{color:#1f4e79}article{background:white;padding:26px;margin:30px 0;border:1px solid #d8e1ec;border-radius:14px}h2{margin:0}img{display:block;width:100%;height:auto;margin-top:24px}small{color:#546b85}@media print{main{padding:0}article{break-inside:avoid;border:0;page-break-after:always}nav{display:none}}</style><main><h1>SESEAY · Arquitectura del proyecto</h1><p>Componentes, API, identidad, aprendizaje y modelo de datos · 26 de noviembre de 2026</p><p class="notice">Configuración de despliegue con Docker Compose, Caddy, Nginx y PostgreSQL.</p><nav><a href="README.md">Guía</a><a href="API.md">Catálogo API (${endpoints.length} operaciones)</a><a href="BASE-DE-DATOS.md">Diccionario (${models.length} modelos)</a></nav>${diagrams.map(d=>`<article id="${d.id}"><h2>${esc(d.title)}</h2><p>${esc(d.subtitle)}</p><a href="imagenes/${d.id}.png">Descargar PNG</a> · <a href="imagenes/${d.id}.svg">Abrir SVG</a> · <a href="fuentes/${d.id}.dot">Fuente DOT</a><a href="imagenes/${d.id}.svg"><img loading="lazy" src="imagenes/${d.id}.svg" alt="${esc(d.title)}"></a><small>${esc(d.note)}</small></article>`).join('')}</main></html>`);
console.log(`Listo: ${diagrams.length} diagramas, ${models.length} modelos, ${relations.length} relaciones, ${endpoints.length} operaciones.`);
