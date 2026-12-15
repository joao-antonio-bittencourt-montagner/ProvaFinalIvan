import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import { pt } from 'vuetify/locale'

export default createVuetify({
  locale: { locale: 'pt', messages: { pt } },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: { primary: '#5E35B1', secondary: '#00897B' }
      }
    }
  }
})
