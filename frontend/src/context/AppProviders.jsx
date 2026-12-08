import { AIChatProvider } from './AIChatContext'
import { AuthProvider } from './AuthContext'
import { FavoritesProvider } from './FavoritesContext'
import { MusicPlayerProvider } from './MusicPlayerContext'
import { PlaylistsProvider } from './PlaylistsContext'
import { ThemeProvider } from './ThemeContext'

export const AppProviders = ({ children }) => (
  <ThemeProvider>
    <AuthProvider>
      <MusicPlayerProvider>
        <FavoritesProvider>
          <PlaylistsProvider>
            <AIChatProvider>{children}</AIChatProvider>
          </PlaylistsProvider>
        </FavoritesProvider>
      </MusicPlayerProvider>
    </AuthProvider>
  </ThemeProvider>
)
