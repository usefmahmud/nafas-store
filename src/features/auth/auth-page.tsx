import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/auth-provider'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/logo'
import { supabase } from '@/services/supabase'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') && params.get('next')!.startsWith('/') ? params.get('next')! : '/account'
  const { user, signIn, signUp, resetPassword } = useAuth()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [forgot, setForgot] = useState(false)

  useEffect(() => {
    if (user && !forgot) navigate(next, { replace: true })
  }, [user, next, navigate, forgot])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(''); setMessage('')
    if (!email.trim() || !password) return
    if (mode === 'register' && fullName.trim().length < 3) {
      setError('اكتب اسمك بالكامل.')
      return
    }
    if (mode === 'register' && password.length < 6) {
      setError('كلمة المرور لازم تكون ٦ أحرف على الأقل.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'login') {
        await signIn(email, password)
        toast.success('أهلًا بيك تاني ✦')
        navigate(next, { replace: true })
      } else {
        const { needsConfirmation } = await signUp(email, password, fullName)
        if (needsConfirmation) {
          setMessage('بعتنالك رابط تأكيد على البريد. افتحه وبعدين سجّل دخولك.')
        } else {
          // attach phone to the freshly created profile if provided
          if (phone.trim()) {
            const { data } = await supabase.auth.getUser()
            if (data.user) await supabase.from('profiles').update({ phone: phone.trim() }).eq('id', data.user.id)
          }
          toast.success('اتعمل حسابك بنجاح ✦')
          navigate(next, { replace: true })
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ، حاول تاني.'
      setError(msg.includes('Invalid login credentials') ? 'البريد أو كلمة المرور غير صحيحة.' : msg)
    } finally {
      setBusy(false)
    }
  }

  async function onForgot(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true); setError(''); setMessage('')
    try {
      await resetPassword(email)
      setMessage('لو البريد ده مسجل عندنا، هيوصلك رابط إعادة تعيين كلمة المرور.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إرسال الرابط')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap grid min-h-[calc(100dvh-180px)] max-w-5xl items-center gap-10 py-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="hidden rounded-[22px] bg-espresso p-8 text-bg lg:block">
        <Logo light />
        <h2 className="mt-8 font-display text-4xl font-bold leading-tight">توقيعك العطري محفوظ معاك في كل مكان.</h2>
        <p className="mt-4 text-sm leading-8 text-bg/65">سجّل دخولك عشان تتابع طلباتك، تحفظ عناوينك، وتضيف العطور لمفضلتك على أي جهاز.</p>
        <ul className="mt-8 space-y-3 text-xs text-bg/80">
          <li className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-gold" /> متابعة الطلبات خطوة بخطوة</li>
          <li className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-gold" /> عناوين شحن جاهزة للطلبات القادمة</li>
          <li className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-gold" /> قائمة مفضلة متزامنة مع كل أجهزتك</li>
        </ul>
      </div>

      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"><ArrowLeft size={15} /> الرئيسية</Link>
        <div className="mt-3 rounded-[20px] border border-line bg-surface p-6 shadow-card md:p-8">
          <p className="eyebrow mb-2">{forgot ? 'استعادة الحساب' : mode === 'login' ? 'أهلًا بيك' : 'انضم لنَفَس'}</p>
          <h1 className="m-0 font-display text-[32px] font-bold leading-tight">{forgot ? 'نسيت كلمة المرور؟' : mode === 'login' ? 'سجّل دخولك' : 'اعمل حساب جديد'}</h1>
          <p className="mt-2 text-xs leading-7 text-muted">{forgot ? 'اكتب بريدك وهنبعتلك رابط لإعادة التعيين.' : mode === 'login' ? 'كمل من حيث ما وقفت.' : 'خطوة واحدة وتفضل عطورك معاك على كل أجهزتك.'}</p>

          {forgot ? (
            <form onSubmit={onForgot} className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor="forgot-email" className="field-label">البريد الإلكتروني</label>
                <div className="relative"><Mail size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" /><input id="forgot-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field pe-10" dir="ltr" placeholder="name@example.com" /></div>
              </div>
              {error && <p role="alert" className="m-0 rounded-lg bg-[#f6e3e0] px-3 py-2.5 text-xs text-danger">{error}</p>}
              {message && <p role="status" className="m-0 rounded-lg bg-[#e4efe6] px-3 py-2.5 text-xs leading-6 text-success">{message}</p>}
              <Button type="submit" size="lg" disabled={busy}>{busy ? 'جارٍ الإرسال…' : 'أرسل رابط الاستعادة'}</Button>
              <button type="button" onClick={() => { setForgot(false); setError(''); setMessage('') }} className="min-h-11 text-xs font-semibold text-muted hover:text-ink">رجوع لتسجيل الدخول</button>
            </form>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="field-label">الاسم الكامل</label>
                    <div className="relative"><UserRound size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" /><input id="auth-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="field pe-10" placeholder="مثال: سلمى أحمد" autoComplete="name" /></div>
                  </div>
                  <div>
                    <label htmlFor="auth-phone" className="field-label">رقم الموبايل (اختياري)</label>
                    <div className="relative"><Phone size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" /><input id="auth-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="field pe-10" placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" /></div>
                  </div>
                </>
              )}
              <div>
                <label htmlFor="auth-email" className="field-label">البريد الإلكتروني</label>
                <div className="relative"><Mail size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" /><input id="auth-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field pe-10" dir="ltr" placeholder="name@example.com" autoComplete="email" /></div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="field-label">كلمة المرور</label>
                  {mode === 'login' && <button type="button" onClick={() => setForgot(true)} className="mb-1 text-[11px] font-semibold text-gold-deep hover:underline">نسيتها؟</button>}
                </div>
                <div className="relative">
                  <LockKeyhole size={16} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input id="auth-password" required type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="field ps-10 pe-10" dir="ltr" placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                  <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} className="absolute start-0 top-0 grid size-12 place-items-center text-muted hover:text-ink">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </div>
              {error && <p role="alert" className="m-0 rounded-lg bg-[#f6e3e0] px-3 py-2.5 text-xs leading-6 text-danger">{error}</p>}
              {message && <p role="status" className="m-0 rounded-lg bg-[#e4efe6] px-3 py-2.5 text-xs leading-6 text-success">{message}</p>}
              <Button type="submit" size="lg" disabled={busy}>{busy ? 'لحظة…' : mode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'}</Button>
            </form>
          )}

          {!forgot && (
            <p className="m-0 mt-5 text-center text-xs text-muted">
              {mode === 'login' ? 'معندكش حساب؟ ' : 'عندك حساب بالفعل؟ '}
              <Link to={`${mode === 'login' ? '/register' : '/login'}${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-gold-deep underline underline-offset-4">
                {mode === 'login' ? 'اعمل حساب' : 'سجّل دخولك'}
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { session, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 6) return setError('كلمة المرور لازم تكون ٦ أحرف على الأقل.')
    if (password !== confirm) return setError('كلمتا المرور غير متطابقتين.')
    setBusy(true)
    try {
      const { error: err } = await supabase.auth.updateUser({ password })
      if (err) throw err
      setDone(true)
      toast.success('اتغيرت كلمة المرور')
      setTimeout(() => navigate('/login'), 1400)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث كلمة المرور')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="wrap py-20 text-center text-sm text-muted">جارٍ التحميل…</div>

  return (
    <div className="wrap max-w-md py-14">
      <div className="rounded-[20px] border border-line bg-surface p-7">
        <p className="eyebrow mb-2">إعادة تعيين كلمة المرور</p>
        <h1 className="m-0 font-display text-3xl font-bold">اختر كلمة مرور جديدة</h1>
        {!session ? (
          <p className="mt-3 text-sm leading-8 text-muted">افتح رابط الاستعادة اللي بعتناه على بريدك عشان تكمل.</p>
        ) : done ? (
          <p className="mt-4 rounded-lg bg-[#e4efe6] px-3 py-2.5 text-xs text-success">تم التحديث بنجاح، جارٍ تحويلك لتسجيل الدخول…</p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <div><label htmlFor="new-pw" className="field-label">كلمة المرور الجديدة</label><input id="new-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" dir="ltr" required /></div>
            <div><label htmlFor="confirm-pw" className="field-label">تأكيد كلمة المرور</label><input id="confirm-pw" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" dir="ltr" required /></div>
            {error && <p role="alert" className="m-0 rounded-lg bg-[#f6e3e0] px-3 py-2.5 text-xs text-danger">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? 'جارٍ الحفظ…' : 'حفظ كلمة المرور'}</Button>
          </form>
        )}
      </div>
    </div>
  )
}
