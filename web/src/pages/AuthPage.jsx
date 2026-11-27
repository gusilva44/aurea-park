import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { Button } from '../components/ui'
import { formatPhoneInput } from '../utils/inputFormatters'

export function AuthPage({ signIn, signUp, notify }) {
  const [isRegistering, setIsRegistering] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    const values = Object.fromEntries(new FormData(event.currentTarget))
    try {
      if (isRegistering) {
        if (values.password !== values.passwordConfirmation) {
          throw new Error('As senhas não coincidem.')
        }
        await signUp(values)
      } else {
        await signIn(values)
      }
      notify(isRegistering ? 'Conta criada. Boas-vindas ao Aurea Park!' : 'Login realizado.')
    } catch (error) {
      notify(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <aside className="auth-welcome">
        <div className="auth-brand">
          <span className="auth-brand-mark">A</span>
          <span>
            <strong>AUREA PARK</strong>
            <small>SEU LUGAR PARA VIVER MAIS</small>
          </span>
        </div>
        <div>
          <span className="auth-kicker">SUA EXPERIÊNCIA COMEÇA AQUI</span>
          <h1>Mais momentos para guardar na memória.</h1>
          <p>
            Organize sua visita, compre ingressos e acompanhe tudo do Aurea Park em um só lugar.
          </p>
        </div>
        <ul className="auth-benefits">
          <li>
            <ShieldCheck size={19} aria-hidden="true" />
            Seus dados e suas compras em uma área segura
          </li>
          <li>
            <UserRound size={19} aria-hidden="true" />
            Carteirinha, ingressos e reservas sempre à mão
          </li>
        </ul>
      </aside>

      <div className="auth-panel">
        <div className="auth-heading">
          <span className="eyebrow">AUREA PARK / ACESSO</span>
          <h1>{isRegistering ? 'Crie sua conta' : 'Que bom ter você de volta'}</h1>
          <p>
            {isRegistering
              ? 'Leva só um instante para começar a viver o parque do seu jeito.'
              : 'Entre para continuar planejando seus próximos momentos.'}
          </p>
        </div>

        <div className="auth-tabs" aria-label="Opções de acesso">
          <button
            className={!isRegistering ? 'active' : ''}
            type="button"
            onClick={() => setIsRegistering(false)}
          >
            Entrar
          </button>
          <button
            className={isRegistering ? 'active' : ''}
            type="button"
            onClick={() => setIsRegistering(true)}
          >
            Criar conta
          </button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {isRegistering && (
            <label>
              Nome completo
              <span className="auth-field">
                <UserRound size={18} aria-hidden="true" />
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Como podemos chamar você?"
                  required
                />
              </span>
            </label>
          )}
          <label>
            E-mail
            <span className="auth-field">
              <Mail size={18} aria-hidden="true" />
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="voce@email.com"
                required
              />
            </span>
          </label>
          {isRegistering && (
            <label>
              Telefone
              <span className="auth-field">
                <UserRound size={18} aria-hidden="true" />
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="numeric"
                  placeholder="(00) 00000-0000"
                  maxLength="15"
                  onChange={formatPhoneInput}
                />
              </span>
            </label>
          )}
          <label>
            Senha
            <span className="auth-field">
              <LockKeyhole size={18} aria-hidden="true" />
              <input
                name="password"
                type="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                placeholder="No mínimo 8 caracteres"
                minLength="8"
                required
              />
            </span>
          </label>
          {isRegistering && (
            <label>
              Confirme a senha
              <span className="auth-field">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  name="passwordConfirmation"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repita sua senha"
                  minLength="8"
                  required
                />
              </span>
            </label>
          )}
          <Button disabled={submitting}>
            {submitting ? 'Aguarde…' : isRegistering ? 'Criar conta' : 'Entrar'}
            {!submitting && <ArrowRight size={18} aria-hidden="true" />}
          </Button>
        </form>
        <p className="auth-footnote">
          {isRegistering
            ? 'Ao criar sua conta, você poderá comprar e reservar com segurança.'
            : 'Ainda não tem conta? Use a aba “Criar conta”.'}
        </p>
      </div>
    </section>
  )
}
