import { Link } from 'react-router-dom'

const sizes = {
  sm: { img: 'h-8 w-8', text: 'text-lg' },
  md: { img: 'h-10 w-10', text: 'text-xl' },
  lg: { img: 'h-14 w-14', text: 'text-2xl' },
}

export const Logo = ({ to = '/home', size = 'md', showText = true, className = '' }) => {
  const style = sizes[size] || sizes.md

  const content = (
    <>
      <img src="/logo.png" alt="SoundScape" className={`${style.img} shrink-0 object-contain`} />
      {showText ? <p className={`${style.text} font-bold tracking-tight text-white`}>SoundScape</p> : null}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={`flex items-center gap-3 transition hover:opacity-90 ${className}`}>
        {content}
      </Link>
    )
  }

  return <div className={`flex items-center gap-3 ${className}`}>{content}</div>
}
