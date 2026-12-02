# Authentication (web)

การ login ฝั่ง `web` ทำงานอย่างไร และสิ่งที่ยังไม่ได้ทำ อ่านคู่กับเอกสาร API: `api/docs/api/auth/login.md`

## Flow

```
/login (LoginForm, client)
  │ 1. zod ตรวจใน browser
  │ 2. await loginAction(values)
  ▼
loginAction (server)
  │ 3. loginSchema.safeParse ซ้ำ
  │ 4. loginUser() → POST {API_URL}/auth/login
  │ 5. createSession(accessToken, expiresIn) → Set-Cookie: access_token
  │ 6. return { ok: true }
  ▼
LoginForm
  │ 7. router.push('/') ภายใน transition เดียวกัน (ปุ่มยัง pending)
  ▼
proxy.ts → เจอ cookie → แสดง /
```

ถ้าไม่สำเร็จ action คืน `{ ok: false, ... }` และฟอร์มแสดงผล:

| กรณี                     | API                       | ผู้ใช้เห็น                                               |
| ----------------------- | ------------------------- | ---------------------------------------------------- |
| รูปแบบ email/password ผิด | ไม่ได้เรียก                  | error ใต้ช่อง                                          |
| email หรือรหัสผ่านไม่ถูก     | 401 `INVALID_CREDENTIALS` | Alert "Incorrect email or password." และล้างช่องรหัสผ่าน |
| API ปิด/ต่อไม่ได้           | —                         | Alert "Cannot reach the server…"                     |
| เรียก Next server ไม่ได้   | —                         | Alert "Something went wrong. Check your connection…" |

## Session cookie

| ค่า                             | เหตุผล                                                                |
| ------------------------------ | -------------------------------------------------------------------- |
| ชื่อ `access_token`              | เก็บ JWT จาก API ตรง ๆ ไม่ได้เข้ารหัสซ้ำ                                   |
| `httpOnly`                     | JavaScript ในหน้าเว็บอ่านไม่ได้ กัน XSS ขโมย token                         |
| `secure` เฉพาะ production      | browser บางตัวไม่รับ Secure cookie บน `http://localhost` ตอน `pnpm dev` |
| `sameSite: 'lax'`              | กัน CSRF จากเว็บอื่นแบบพื้นฐาน แต่ยังพาลิงก์จากภายนอกเข้ามาแบบ login อยู่ได้       |
| `maxAge` = `expiresIn` ของ API | cookie หมดอายุพร้อม token ไม่ต้องเช็กวันหมดอายุเอง                          |

โค้ดอยู่ที่ `src/lib/session.ts` ชื่อ cookie อยู่ที่ `src/lib/session-cookie.ts` แยกไฟล์เพราะ `proxy.ts` ต้องใช้ แต่ import ไฟล์ที่มี `server-only` ไม่ได้

## หน้าที่ต้อง login (`src/proxy.ts`)

- **ทุกหน้าต้อง login** ยกเว้น `/login` และ `/register` (`PUBLIC_PATHS`) ถ้าไม่มี cookie จะถูกส่งไป `/login`
- เป็น **optimistic check**: ดูแค่ว่ามี cookie ไม่ได้ตรวจว่า token ถูกต้อง เพราะ API ยังไม่มี endpoint ให้ตรวจ และ Proxy ทำงานทุก request (รวม prefetch) จึงไม่ควรเรียก API
- การตรวจจริงคือตอนเรียก API ด้วย token ถ้า token ใช้ไม่ได้ API จะตอบ 401

## ผู้ใช้ปัจจุบัน

- `getCurrentUser()` (`src/lib/current-user.ts`) อ่าน token จาก cookie แล้วเรียก `GET /auth/me` คืน `User` หรือ `null`
- **ไม่ throw เลย**: ไม่มี cookie, token ใช้ไม่ได้ (401) หรือ API ล่ม ได้ `null` ทั้งหมด header จึงทำให้ทั้งหน้าพังไม่ได้ (401 ไม่ log, error อื่น `console.error`)
- ครอบด้วย `cache()` ของ React เรียกหลายที่ใน request เดียวยิง API ครั้งเดียว
- อ่าน cookie จึงต้องอยู่ใต้ `<Suspense>` (Cache Components) เช่น `AccountMenu` ใน header

## Logout

- กด avatar ที่ header → เมนูบัญชี → "ออกจากระบบ"
- `logoutAction` ลบ cookie แล้วฟอร์ม/เมนูเรียก `router.push('/login')` ใน transition เดียวกัน ระหว่างนั้นเมนูค้างไว้และแสดง spinner ถ้าเรียก action ไม่สำเร็จจะเปลี่ยนข้อความเป็น "ออกจากระบบไม่สำเร็จ ลองอีกครั้ง"
- ถ้า cookie มีแต่ token ใช้ไม่ได้ header แสดง avatar ทั่วไป เมนูไม่มีส่วนชื่อผู้ใช้ แต่ยังออกจากระบบได้

## การตัดสินใจที่ทำไปโดยยังไม่ได้ถามเจ้าของโปรเจกต์

1. **ทุกหน้าต้อง login โดยปริยาย** (เหมือน Facebook) แทนการระบุทีละหน้า หน้าใหม่จึงถูกป้องกันอัตโนมัติ ถ้าต้องการหน้าสาธารณะให้เพิ่มใน `PUBLIC_PATHS`
2. **ไม่เด้งคนที่ login แล้วออกจาก `/login` และ `/register`** ตอนตัดสินใจยังไม่มี logout ตอนนี้มีแล้ว จะเพิ่มการเด้งใน `proxy.ts` ก็ได้
3. **รหัสผิดแสดงเป็น Alert ข้อความเดียว** ไม่ชี้ว่า email หรือรหัสผ่านผิด เพื่อไม่บอกว่า email นี้มีบัญชีหรือไม่ (API ก็ตอบแบบนี้)
4. **เปลี่ยนหน้าด้วย `router.push('/')` ฝั่ง client** ตาม convention เดียวกับ register
5. **ไม่ได้เก็บข้อมูล `user` จาก response login** ข้อมูลผู้ใช้ดึงใหม่จาก `GET /auth/me` ผ่าน `getCurrentUser()` (ดูหัวข้อผู้ใช้ปัจจุบัน)
6. **ใช้กฎรหัสผ่านเดียวกับตอนสมัครในฟอร์ม login** ตามที่ API ตรวจ (8–128 ตัว, `A-Z a-z 0-9 * _ !`)

## ยังไม่ได้ทำ / ข้อควรระวัง

- **Logout ไม่ได้ยกเลิก token ที่ API**: API ไม่มี logout (JWT แบบ stateless) ถ้า token ถูกคัดลอกไปก่อน logout จะยังใช้ได้จนหมดอายุ
- **ไม่มี refresh token**: token อายุ `JWT_EXPIRES_IN` (ค่าตั้งต้น 3600 วินาที) หมดแล้ว cookie หายและต้อง login ใหม่
- **ลิงก์ "Forgotten password?"** ไป `/forgot-password` ซึ่งยังไม่มี และตอนนี้ Proxy จะเด้งคนที่ยังไม่ login ไป `/login`
- **path ที่มีจุด (`.`) ไม่ผ่าน Proxy**: `matcher` ข้ามไฟล์อย่าง `favicon.ico` ด้วยการข้ามทุก path ที่มีจุด ถ้าวันหลังมี route แบบ `/u/john.doe` ต้องแก้ matcher
- **production ต้องใช้ HTTPS** เพราะ cookie เป็น `Secure`
