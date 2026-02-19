import path from 'path'
import fs from 'fs'

// Шрифты pdfmake: Times New Roman для ГОСТ-документов
// Файлы шрифтов должны лежать в public/fonts/
const fontsDir = path.join(process.cwd(), 'public', 'fonts')

function fontBuffer(filename: string) {
  const filePath = path.join(fontsDir, filename)
  if (fs.existsSync(filePath)) return fs.readFileSync(filePath)
  // Fallback: встроенный Roboto из pdfmake
  return undefined
}

const fonts = {
  Times: {
    normal:      fontBuffer('Times-Roman.ttf'),
    bold:        fontBuffer('Times-Bold.ttf'),
    italics:     fontBuffer('Times-Italic.ttf'),
    bolditalics: fontBuffer('Times-BoldItalic.ttf'),
  },
  Roboto: {
    normal:      path.join(process.cwd(), 'node_modules/pdfmake/build/vfs_fonts.js'),
    bold:        path.join(process.cwd(), 'node_modules/pdfmake/build/vfs_fonts.js'),
    italics:     path.join(process.cwd(), 'node_modules/pdfmake/build/vfs_fonts.js'),
    bolditalics: path.join(process.cwd(), 'node_modules/pdfmake/build/vfs_fonts.js'),
  },
}

export default fonts
