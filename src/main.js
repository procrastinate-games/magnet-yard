import './ui/game.css'
import { Game } from './core/Game.js'
import { en, ru } from './ui/locale.js'
import { gameState } from './core/GameState.js'
if (document.querySelector('canvas').getContext('webgl2', { antialias: true })) new Game()
else document.body.textContent = (gameState.lang === 'ru' ? ru : en).no3d
