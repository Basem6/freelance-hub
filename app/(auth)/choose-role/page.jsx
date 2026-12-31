'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { BriefcaseBusiness, LaptopMinimal, ArrowRight } from 'lucide-react'
import { useAppDispatch } from '../../lib/hooks'
import { setUser } from '../../lib/Features/authSlice'

const roles = [
    {
        id: 'client',
        title: 'Client',
        description: 'Post jobs and hire',
        icon: BriefcaseBusiness,
    },
    {
        id: 'freelancer',
        title: 'Freelancer',
        description: 'Work and get paid',
        icon: LaptopMinimal,
    },
]

export default function ChooseRolePage() {
    const [flowType, setFlowType] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    const [errorMsg, setErrorMsg] = useState(null)
    const dispatch = useAppDispatch()
    const router = useRouter()
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        setFlowType(sessionStorage.getItem('googleData') ? 'google' : 'register')
    }, [])

    async function handleSelect(role) {
        if (flowType !== 'google') {
            router.push(`/sign?role=${encodeURIComponent(role)}`)
            return
        }

        setSubmitting(true)
        setErrorMsg(null)

        try {
            const res = await fetch('/api/auth/google/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role }),
            })
            const result = await res.json().catch(() => null)

            // Google session expired: start over
            if (res.status === 401) {
                sessionStorage.removeItem('googleData')
                window.location.replace('/login')
                return
            }
            if (res.status === 403) {
                sessionStorage.removeItem('googleData')
                return
            }
            if (!res.ok || !result?.success) {
                throw new Error(result?.message || 'Could not create your account')
            }

            sessionStorage.removeItem('googleData')
            console.log('Google registration successful:', result)
            dispatch(setUser(result.data))
            window.location.replace('/')
            
        } catch (err) {
            setErrorMsg(err.message || 'Something went wrong. Please try again.')
            setSubmitting(false)
        }
    }

    return (
        <div className="flex min-h-screen overflow-hidden pt-10 flex-col bg-gradient-to-b from-orange-50 via-white to-gray-100 text-[#171717]">
            <main className="flex flex-1  overflow-hidden items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
                <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }}
                    className="w-full "
                >
                    <div className="mx-auto max-w-[620px] text-center">
                        <p className="text-sm font-semibold text-[#FF7A00]">GETTING STARTED</p>
                        <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl" dir="auto">
                            How do you want to use Hemma?
                        </h1>
                        <p className="mx-auto mt-4 max-w-[500px] text-base leading-7 text-gray-500" dir="auto">
                            Choose the experience that best matches what you want to do.
                        </p>
                        {errorMsg && (
                            <p role="alert" className="mt-4 text-sm text-red-500">{errorMsg}</p>
                        )}
                    </div>

                    <div role="group" aria-label="Choose your Hemma role" className="flex gap-9 justify-center flex-nowrap mt-8 sm:mt-10">
                        {roles.map((role, index) => {
                            const Icon = role.icon
                            return (
                                <motion.button
                                    key={role.id}
                                    type="button"
                                    disabled={!flowType || submitting}
                                    onClick={() => handleSelect(role.id)}
                                    initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0, scale: 1.01 }}
                                    transition={{
                                        duration: reduceMotion ? 0 : 0.28,
                                        delay: reduceMotion ? 0 : index * 0.08,
                                    }}
                                    whileTap={reduceMotion ? undefined : { scale: 0.995 }}
                                    className="relative border-none flex group w-fit flex-col rounded-sm p-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-wait"
                                >
                                    <span className="inline-flex  opacity-80 hover:opacity-100 transition-opacity duration-200 size-30  md:size-50  bg-gradient-to-br from-orange-50/20 from-[0%] via-orange-300/90 via-[45%] to-orange-50/30 to-[100%] items-center justify-center rounded-lg">
                                        <Icon size={41} strokeWidth={1.4} aria-hidden="true" />
                                    </span>

                                    <span className="mt-6 text-xl justify-center text-[#171717] flex gap-3 items-center" dir="auto">
                                        <span>{role.title}</span>
                                        <span className="group-hover:translate-x-2 transition-transform duration-200"><ArrowRight size={20} strokeWidth={1.5} /></span>
                                    </span>
                                    <span className="mt-2 text-center text-xs  md:text-sm leading-6 text-gray-500" dir="auto">
                                        {role.description}
                                    </span>
                                </motion.button>
                            )
                        })}
                    </div>
                </motion.div>
            </main>
        </div>
    )
}