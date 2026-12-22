import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { useGSAP } from '@gsap/react'

// Register once for the whole app instead of inside every effect.
gsap.registerPlugin(ScrollToPlugin, useGSAP)

export { gsap, useGSAP }
