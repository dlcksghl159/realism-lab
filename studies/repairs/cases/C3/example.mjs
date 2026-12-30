import { createShop } from './game.mjs'

const shop = createShop(2)
const rope = { id: 'rope', cost: 9, enabled: true }
const hook = { id: 'hook', cost: 15, enabled: true }
const chalk = { id: 'chalk', cost: 3, enabled: true }

shop.refresh([rope, hook])
shop.down()
console.log('Holding Buy', shop.view())
shop.refresh([chalk, rope, hook])
console.log('After refresh', shop.view())
console.log('Released', shop.up())
