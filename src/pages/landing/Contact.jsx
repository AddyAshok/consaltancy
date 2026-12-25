import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Clock, Mail, MapPin } from 'lucide-react'
import SuccessCheck from '../../components/animations/SuccessCheck'
import Button from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Field'
import { ENQUIRY_TOPICS, FAKE_OFFER_TOPIC, ISSUER } from '../../data/constants'
import { useForm } from '../../hooks/useForm'
import { useStore } from '../../store/useStore'
import { email, minLength, optional, phone, required } from '../../utils/validation'
import { PageBanner, WIDTH } from './parts'
import Site from './Site'

export default function Contact() {
  const [params] = useSearchParams()
  const sendEnquiry = useStore((s) => s.sendEnquiry)
  const [sentBy, setSentBy] = useState('')
  const { bind, submit, submitting, reset } = useForm(
    { name: '', email: '', phone: '', topic: params.get('topic') === 'fake-offer' ? FAKE_OFFER_TOPIC : '', message: '' },
    { name: [required('Name')], email: [required('Email'), email], phone: [optional(phone)], topic: [required('Topic')], message: [required('Message'), minLength('Message', 10)] },
  )
  const send = submit((v) => {
    sendEnquiry({ ...v, name: v.name.trim(), email: v.email.trim(), message: v.message.trim() })
    setSentBy(v.name.trim().split(' ')[0])
    reset({ name: '', email: '', phone: '', topic: '', message: '' })
  })
  return (
    <Site title="Contact us">
    <PageBanner title="Contact us" text="We read every message and reply in plain language." />
    <section className="bg-raised">
      <div className={`${WIDTH} grid gap-12 py-14 lg:grid-cols-[2fr_3fr] lg:py-20`}>
        <div>
          <h2 className="text-3xl font-bold">Tell us what you need</h2>
          <p className="mt-5 max-w-md text-lg">A crew for Monday, a question about pay, or an offer that looks wrong. Pick a topic and write it in your own words.</p>
          <ul className="mt-10 space-y-5">
            {[[MapPin, ISSUER.address], [Mail, ISSUER.email], [Clock, 'Monday to Saturday, 9 am to 7 pm']].map(([Icon, text]) => <li key={text} className="flex max-w-sm gap-4"><Icon size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden />{text}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border bg-surface p-6 shadow-card sm:p-10" aria-live="polite">
          {sentBy ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <SuccessCheck size={88} />
              <h3 className="mt-6 text-2xl font-bold">Thank you, {sentBy}.</h3>
              <p className="mt-2 max-w-sm text-muted">In this demo, your message is saved in this browser only. Log in as Admin and open Enquiries to see it.</p>
              <Button variant="secondary" className="mt-6" onClick={() => setSentBy('')}>Send another message</Button>
            </div>
          ) : (
            <form noValidate onSubmit={send} className="grid gap-5 sm:grid-cols-2">
              <Input label="Your name" autoComplete="name" {...bind('name')} />
              <Select label="Topic" placeholder="Choose a topic" options={ENQUIRY_TOPICS} {...bind('topic')} />
              <Input label="Email" type="email" autoComplete="email" {...bind('email')} />
              <Input label="Mobile number (optional)" type="tel" autoComplete="tel" {...bind('phone')} />
              <Textarea label="Message" rows={5} className="sm:col-span-2" hint="For a crew, add the site, skill, shift and start date." {...bind('message')} />
              <div className="sm:col-span-2"><Button type="submit" size="lg" loading={submitting} className="w-full rounded-full! sm:w-auto">Send message</Button></div>
            </form>
          )}
        </div>
      </div>
    </section>
    </Site>
  )
}
