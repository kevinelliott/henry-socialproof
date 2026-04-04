'use client'

import { useEffect, useState } from 'react'

export type NotificationData = {
  id: string
  type: 'purchase' | 'signup' | 'review' | 'visitor'
  name?: string
  location?: string
  product?: string
  rating?: number
  count?: number
  timeAgo?: string
}

type Position = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'
type Style = 'minimal' | 'rounded' | 'card'

interface Props {
  notification: NotificationData | null
  position?: Position
  style?: Style
  visible: boolean
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getAvatarColor(name: string) {
  const colors = [
    'bg-emerald-500', 'bg-blue-500', 'bg-purple-500',
    'bg-orange-500', 'bg-pink-500', 'bg-cyan-500',
  ]
  const idx = name.charCodeAt(0) % colors.length
  return colors[idx]
}

export default function NotificationPopup({ notification, position = 'bottom-left', style = 'rounded', visible }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (visible && notification) {
      const t = setTimeout(() => setShow(true), 50)
      return () => clearTimeout(t)
    } else {
      setShow(false)
    }
  }, [visible, notification])

  if (!notification) return null

  const positionClasses = {
    'bottom-left': 'bottom-6 left-6',
    'bottom-right': 'bottom-6 right-6',
    'top-left': 'top-20 left-6',
    'top-right': 'top-20 right-6',
  }

  const slideFrom = position.includes('left') ? '-translate-x-full' : 'translate-x-full'

  const styleClasses = {
    minimal: 'bg-slate-800 border border-slate-700 rounded-lg shadow-lg',
    rounded: 'bg-white rounded-2xl shadow-2xl border border-gray-100',
    card: 'bg-white rounded-xl shadow-xl border border-gray-200',
  }

  const textColor = style === 'minimal' ? 'text-white' : 'text-gray-900'
  const subColor = style === 'minimal' ? 'text-slate-400' : 'text-gray-500'

  const renderContent = () => {
    if (notification.type === 'visitor') {
      return (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <div>
            <p className={`text-sm font-semibold ${textColor}`}>
              <span className="text-blue-500 font-bold">{notification.count}</span> people viewing
            </p>
            <p className={`text-xs ${subColor}`}>this page right now</p>
          </div>
        </div>
      )
    }

    if (notification.type === 'review') {
      return (
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${getAvatarColor(notification.name || 'A')} rounded-full flex items-center justify-center flex-shrink-0`}>
            <span className="text-white text-xs font-bold">{getInitials(notification.name || 'A')}</span>
          </div>
          <div>
            <p className={`text-sm font-semibold ${textColor}`}>{notification.name}</p>
            <p className={`text-xs ${subColor}`}>from {notification.location} left a review</p>
            <div className="flex gap-0.5 mt-0.5">
              {Array.from({ length: notification.rating || 5 }).map((_, i) => (
                <span key={i} className="text-yellow-400 text-xs">★</span>
              ))}
            </div>
          </div>
        </div>
      )
    }

    const icon = notification.type === 'signup' ? (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ) : (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    )

    return (
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 ${getAvatarColor(notification.name || 'A')} rounded-full flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-xs font-bold">{getInitials(notification.name || 'A')}</span>
        </div>
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${textColor} truncate`}>{notification.name}</p>
          <p className={`text-xs ${subColor}`}>
            from {notification.location}{' '}
            {notification.type === 'signup' ? 'just signed up' : 'just purchased'}
          </p>
          {notification.product && (
            <p className={`text-xs font-medium ${style === 'minimal' ? 'text-emerald-400' : 'text-emerald-600'} truncate`}>
              {notification.product}
            </p>
          )}
        </div>
        <div className={`flex-shrink-0 w-2 h-2 rounded-full bg-emerald-400 ml-1`} />
      </div>
    )
  }

  return (
    <div
      className={`fixed ${positionClasses[position]} z-[9999] w-72 max-w-[calc(100vw-3rem)] transition-all duration-500 ease-out ${
        show ? 'opacity-100 translate-x-0' : `opacity-0 ${slideFrom}`
      }`}
    >
      <div className={`p-3 ${styleClasses[style]}`}>
        {renderContent()}
        <p className={`text-[10px] ${subColor} mt-1.5 text-right`}>{notification.timeAgo}</p>
      </div>
    </div>
  )
}
