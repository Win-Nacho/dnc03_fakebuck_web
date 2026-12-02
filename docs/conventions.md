# Frontend conventions

แนวทางการเขียนโค้ดของ `web` (Next.js) สรุปจากสิ่งที่ใช้อยู่จริงในโปรเจกต์ ถ้าโค้ดใหม่ต่างจากนี้ ให้แก้เอกสารนี้ไปพร้อมกัน

## Stack

| เรื่อง            | ใช้                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------- |
| Framework       | Next.js 16 (App Router, `cacheComponents` เปิดอยู่), React 19                                      |
| ภาษา            | TypeScript, import alias `@/*` → `src/*`                                                        |
| Styling         | Tailwind CSS v4, shadcn/ui (preset `base-nova` บน **Base UI** ไม่ใช่ Radix), ไอคอน `lucide-react` |
| ฟอร์ม            | react-hook-form + zod + `@hookform/resolvers`                                                   |
| เรียก API        | axios ฝั่ง server เท่านั้น (BFF)                                                                     |
| Package manager | pnpm (`npx` ในเครื่องนี้ใช้ไม่ได้ ใช้ `pnpm dlx` แทน)                                                   |

## โครงสร้างโฟลเดอร์

```
src/
├── app/                 route, page, layout
│   └── (auth)/          route group: layout ร่วมของ login/register ไม่อยู่ใน URL
├── components/
│   ├── ui/              component จาก shadcn (สร้างด้วย CLI แก้ได้แต่ระวัง)
│   ├── auth/            component ของ feature เช่น register-card, register-form
│   ├── brand/           logo และของที่ใช้ทั้งเว็บ
│   ├── layout/          header ของหน้าที่ login แล้ว และเมนูบัญชี
│   └── profile/         ส่วนของหน้า profile (cover, header, intro)
├── actions/             Server Actions ('use server') แยกไฟล์ตาม feature
├── api/                 ฟังก์ชันเรียก NestJS ทีละ endpoint (server-only)
├── lib/                 api.ts (axios client), session.ts (cookie), session-cookie.ts, current-user.ts, utils.ts
├── schemas/             zod schema ของฟอร์ม
├── types/               type ที่ใช้ร่วมกัน (ไม่มี runtime code)
└── proxy.ts             ตรวจ cookie ก่อนเข้าทุกหน้า (ดู docs/auth.md)
```

## การไหลของข้อมูล (BFF)

browser ไม่เรียก NestJS ตรง ทุก request ผ่าน Next server

```
Client component (form)
   │  await someAction(values)
   ▼
actions/<feature>.ts   'use server'  ตรวจ input ซ้ำ, แปลง ApiError → ActionResult
   ▼
api/<feature>.ts       server-only   รู้ path / body / response ของ endpoint
   ▼
lib/api.ts             server-only   axios, baseURL จาก API_URL, แปลง error เป็น ApiError
   ▼
NestJS (API_URL)
```

| ชั้น          | ทำ                                                                               | ห้ามทำ                                                 |
| ----------- | -------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **action**  | `safeParse` input อีกรอบ, เรียก api layer, แปลง error ให้ฟอร์ม, ตั้ง/ลบ session cookie | รู้ path ของ API, แกะ `res.data.data`                   |
| **api**     | เรียก endpoint เดียว, คืน payload ที่แกะ `data` แล้ว, throw `ApiError`                 | import React, อ่าน cookie เอง, จัดการข้อความ error ให้ผู้ใช้ |
| **lib/api** | ตั้งค่า axios, แปลง error ทุกแบบเป็น `ApiError`                                       | รู้จัก endpoint ใด endpoint หนึ่ง                          |

## การตั้งชื่อและ export

- **ชื่อไฟล์** เป็น kebab-case: `register-form.tsx`, `brand-logo.tsx`
- **Component** เป็น named export แบบ PascalCase: `export function RegisterForm()`
- **default export** ใช้เฉพาะไฟล์ที่ Next บังคับ: `page.tsx`, `layout.tsx`, `error.tsx`
- **Server Action** ลงท้ายด้วย `Action`: `registerAction`, `loginAction`
- **ฟังก์ชันใน api layer** เป็น verb + noun: `registerUser`, `getMe`
- **Schema** ลงท้ายด้วย `Schema`: `registerSchema`; type คู่กันคือ `RegisterFormValues` (`z.input`, ค่าในฟอร์ม) และ `RegisterInput` (`z.output`, ค่าที่ส่งต่อ)
- ไฟล์ที่ใช้ได้เฉพาะฝั่ง server ใส่ `import 'server-only';` บรรทัดแรก

## Server / Client component

- component เป็น server component โดยปริยาย ใส่ `'use client'` เฉพาะไฟล์ที่ใช้ hook หรือ event handler
- ดัน `'use client'` ไปที่ใบล่างสุดเท่าที่ทำได้ เช่น `register-form.tsx` เป็น client แต่ `register-card.tsx`, `page.tsx`, `layout.tsx` ยังเป็น server
- client component import ได้แค่ type จาก `@/types/*` ห้าม import `@/lib/api` หรือ `@/api/*` (`server-only` จะทำให้ build พัง)

## Code style

- Prettier: `singleQuote: true`, `trailingComma: 'all'`, `prettier-plugin-tailwindcss` เรียงคลาส (รวมคลาสใน `cn()` และ `cva()`)
- หลัง `pnpm dlx shadcn@latest add …` ต้องรัน `pnpm format` เพราะ shadcn สร้างไฟล์แบบ double quote และไม่มี semicolon
- คอมเมนต์ในโค้ดเขียนเป็นภาษาอังกฤษ อธิบาย _ทำไม_ ไม่ใช่ _ทำอะไร_
- ข้อความใน UI ตอนนี้เป็นภาษาอังกฤษ

## UI และ styling

ทำตามกฎของ skill shadcn (`.claude/skills/shadcn/rules/`) โดยเฉพาะ:

- **ใช้สีเชิงความหมาย** เช่น `bg-primary`, `text-muted-foreground` ห้ามใช้สีดิบอย่าง `bg-blue-500` หรือ hex และห้ามเขียน `dark:` override สีเอง
- **ธีมสีแบบ Facebook** กำหนดใน `src/app/globals.css` (`--primary: #0866ff`, พื้นหลัง `#f0f2f5`, การ์ดสีขาว) จะเปลี่ยนสีให้แก้ที่ token ไม่ใช่ที่ component
- **`className` ใช้จัด layout** (ความกว้าง, ระยะห่าง, ตำแหน่ง) ไม่ใช้เปลี่ยนสีหรือตัวอักษรของ component
- ระยะห่างใช้ `flex` + `gap-*` ไม่ใช้ `space-x-*` / `space-y-*`; ขนาดกว้างเท่ายาวใช้ `size-*`
- **Base UI:** ปุ่มที่เป็นลิงก์เขียน `render={<Link href="…" />}` คู่กับ `nativeButton={false}` (ไม่มี `asChild` แบบ Radix)
- **ฟอนต์:** IBM Plex Sans + IBM Plex Sans Thai ผ่าน `next/font/google` ตั้งเป็น `--font-sans` แล้ว ไม่ต้องใส่คลาสฟอนต์เอง

## ฟอร์ม

### Schema

- อยู่ใน `src/schemas/<feature>.ts`
- กฎและข้อความ error ต้องตรงกับ DTO ของ API (`api/src/auth/dto/credential-fields.ts`) แก้ฝั่งหนึ่งต้องแก้อีกฝั่ง
- field ที่ไม่บังคับ: รับ `''` จาก input แล้ว `.optional().transform((v) => v || undefined)` เพื่อไม่ส่ง `''` ไป API และให้ action parse ค่าที่ parse แล้วซ้ำได้

### Component ฟอร์ม

- `useForm<FormValues, unknown, Input>({ resolver: zodResolver(schema), defaultValues, mode: 'onTouched' })`
- ทุกช่องใช้ `Controller` + `Field` + `FieldLabel` + `Input` + `FieldError` ภายใน `FieldGroup`
- ตอน invalid ใส่ทั้ง `data-invalid` ที่ `Field` และ `aria-invalid` ที่ `Input`
- label ที่ไม่แสดงบนจอ ใช้ `FieldLabel className="sr-only"` ห้ามตัด label ทิ้ง
- `<form noValidate>` ให้ zod ตรวจอย่างเดียว ไม่ใช้กล่องเตือนของ browser
- ไม่ใส่ `maxLength` ที่ input ถ้า schema ตรวจความยาวอยู่แล้ว (ไม่งั้น error จะไม่มีวันขึ้น)

### สถานะกำลังส่ง

- ใช้ `useTransition` ไม่ใช้ `formState.isSubmitting` เพราะ `isPending` ครอบช่วงเปลี่ยนหน้าหลัง action ด้วย
- ครอบฟอร์มด้วย `<fieldset disabled={isPending}>`, ใส่ `data-disabled={isPending}` ที่ `Field`, `aria-busy={isPending}` ที่ `<form>`
- ปุ่ม: `<Spinner data-icon="inline-start" />` + ข้อความ "…ing…"

### การแสดง error

| error               | ที่มา                                      | แสดงที่                                                               |
| ------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| ช่องใดช่องหนึ่งผิด       | zod ใน browser, `fieldErrors` จาก action | `FieldError` ใต้ช่อง                                                  |
| ไม่ใช่ของช่องใด        | `formError` จาก action                   | `form.setError('root')` → `Alert variant="destructive"` บนสุดของฟอร์ม |
| เรียก action ไม่สำเร็จ | เน็ตหลุด, Next server ล่ม                   | `try/catch` รอบ `await action()` → `root` error เดียวกัน              |

ต้องมี `try/catch` รอบการเรียก action เสมอ error ที่หลุดออกจาก `startTransition` จะไปถึง error boundary และแทนทั้งหน้า

### หลังส่งสำเร็จ

- action คืน `{ ok: true }` แล้วฟอร์มเรียก `router.push(...)` **ภายใน `startTransition` เดิม** ปุ่มจะ pending ต่อจนหน้าใหม่โหลดเสร็จ (เช่น register สำเร็จ → `/login`)
- ถ้าจำเป็นต้องใช้ `redirect()` ใน action: promise ฝั่ง client จะ reject ด้วย redirect error ต้องเรียก `unstable_rethrow(error)` (จาก `next/navigation`) บรรทัดแรกของ `catch` ไม่งั้นจะขึ้น Alert แทนการเปลี่ยนหน้า

## Server Actions

- ไฟล์ `src/actions/<feature>.ts` บรรทัดแรกเป็น `'use server'`
- พารามิเตอร์เป็น `unknown` เสมอ แล้ว `schema.safeParse` ใหม่ ใครก็เรียก action ตรงได้
- คืน `ActionResult` (`src/types/action.ts`): `{ ok: true }` หรือ `{ ok: false, fieldErrors?, formError? }`
- จับเฉพาะ `ApiError` แล้วแปลงตาม `error.code` (เช่น `EMAIL_ALREADY_REGISTERED` → `fieldErrors.email`) error ชนิดอื่นให้ `throw` ต่อ อย่ากลืน
- error ที่ไม่รู้จัก: `console.error` ฝั่ง server แล้วคืน `formError` ข้อความกลาง ๆ ห้ามส่งรายละเอียดภายในให้ browser

## API layer

- `src/api/<feature>.ts` ขึ้นต้นด้วย `import 'server-only'`
- หนึ่งฟังก์ชันต่อหนึ่ง endpoint ใส่ JSDoc บอก method + path และ error code ที่ throw ได้
- ใช้ `api.<method><ApiSuccess<T>>(path, body)` แล้วคืน `res.data.data`
- error ทุกแบบมาเป็น `ApiError` (`status`, `code`, `message`, `details`); ต่อ API ไม่ได้คือ `503 API_UNREACHABLE`
- type ของ response อยู่ใน `src/types/` (เช่น `User`) ให้ตรงกับเอกสารใน `api/docs/api/`

## Session และหน้าที่ต้อง login

รายละเอียดอยู่ใน [auth.md](./auth.md) สรุปกฎ:

- access token เก็บใน cookie `access_token` แบบ httpOnly เท่านั้น อ่าน/เขียนผ่าน `src/lib/session.ts` (`createSession`, `getAccessToken`, `deleteSession`) ห้ามส่ง token ไปให้ client component
- ตั้งหรือลบ cookie ได้แค่ใน Server Action หรือ Route Handler
- ทุกหน้าต้อง login ยกเว้นที่อยู่ใน `PUBLIC_PATHS` ของ `src/proxy.ts` หน้าใหม่ที่ไม่ต้อง login ต้องเพิ่มในรายการนี้
- Proxy เช็กแค่ว่ามี cookie ไม่ได้ตรวจ token การเรียก API ที่ต้อง login ต้องแนบ token จาก `getAccessToken()` และจัดการ 401 เสมอ
- ไฟล์ที่ `proxy.ts` import ห้ามมี `import 'server-only'` (Proxy ไม่ได้ build เป็น Server Component)

## Caching

- โปรเจกต์เปิด Cache Components: cache ด้วย `'use cache'` + `cacheLife()` / `cacheTag()` ที่ระดับฟังก์ชันหรือ component ไม่ใช้ option ของ `fetch` (`next.revalidate`) ซึ่งเป็นแบบเก่า
- ฟังก์ชันที่มี `'use cache'` อ่าน `cookies()` ข้างในไม่ได้ ให้อ่าน token ข้างนอกแล้วส่งเป็น argument หรือใช้ `'use cache: private'`
- POST / mutation ไม่ต้อง cache

## Environment

- `.env.local` (ไม่ commit) คัดลอกจาก `.env.example` (commit)
- `API_URL` ไม่มี `NEXT_PUBLIC_` เพื่อให้อ่านได้แค่ฝั่ง server ตรวจด้วย zod ตอนโหลด `lib/api.ts`
- ตัวแปรใหม่ต้องเพิ่มใน `.env.example` ด้วย

## ก่อน commit

```bash
pnpm format       # หรือ pnpm format:check
pnpm lint
pnpm build        # รวม type check
```

- commit แบบ conventional commits (`feat(auth): …`, `fix: …`, `chore: …`, `style: …`) แยก commit ตามเรื่อง
- push ขึ้น `main` ตรง

## เพิ่ม feature ใหม่ ทำตามลำดับนี้

1. type ของ response ใน `src/types/`
2. schema ใน `src/schemas/` (ตรงกับ DTO ของ API)
3. ฟังก์ชันใน `src/api/<feature>.ts`
4. Server Action ใน `src/actions/<feature>.ts`
5. component ใน `src/components/<feature>/` (card เป็น server, form เป็น client)
6. route ใน `src/app/`
