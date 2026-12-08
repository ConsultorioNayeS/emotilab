import test from 'node:test'
import assert from 'node:assert/strict'
import { SCENARIOS } from '../data/scenariosData.js'

test('cada escenario tiene grafo íntegro y finales alcanzables', () => {
  assert.ok(SCENARIOS.length >= 5)
  for (const scenario of SCENARIOS) {
    const nodeIds = new Set(Object.keys(scenario.nodes))
    assert.ok(nodeIds.has(scenario.startNode), `${scenario.id}: falta nodo inicial`)
    const reachable = new Set()
    const queue = [scenario.startNode]
    while (queue.length) {
      const id = queue.pop()
      if (reachable.has(id)) continue
      reachable.add(id)
      const node = scenario.nodes[id]
      assert.ok(node, `${scenario.id}: nodo inexistente ${id}`)
      for (const choice of node.choices || []) {
        assert.ok(nodeIds.has(choice.nextNode), `${scenario.id}: destino inexistente ${choice.nextNode}`)
        queue.push(choice.nextNode)
      }
      if (!node.isEnding) {
        assert.ok(node.choices?.length > 0, `${scenario.id}: callejón sin salida en ${id}`)
      }
    }
    assert.deepEqual([...reachable].sort(), [...nodeIds].sort(), `${scenario.id}: nodos inalcanzables`)
    assert.ok([...reachable].some((id) => scenario.nodes[id].isEnding))
  }
})

test('hay 10 escenarios con intro, práctica y fuente citada', () => {
  assert.equal(SCENARIOS.length, 10)
  const ids = new Set(SCENARIOS.map((s) => s.id))
  assert.equal(ids.size, 10, 'ids duplicados')
  for (const scenario of SCENARIOS) {
    assert.ok(scenario.intro?.length > 20, `${scenario.id}: falta intro`)
    assert.ok(scenario.practice?.length > 20, `${scenario.id}: falta práctica`)
    assert.ok(scenario.source?.text?.length > 20, `${scenario.id}: falta texto de fuente`)
    assert.ok(scenario.source?.label, `${scenario.id}: falta etiqueta de fuente`)
    assert.match(scenario.source?.url || '', /^https:\/\//, `${scenario.id}: fuente sin enlace`)
    assert.ok(scenario.title && scenario.tag && scenario.iconName, `${scenario.id}: faltan datos de tarjeta`)
  }
})

test('cada escenario ofrece caminos cuidados y caminos que cuestan, sin puntajes', () => {
  for (const scenario of SCENARIOS) {
    const endings = Object.values(scenario.nodes).filter((n) => n.isEnding)
    assert.ok(endings.length >= 3, `${scenario.id}: pocos finales`)
    assert.ok(endings.some((n) => n.outcomeType === 'optimal'), `${scenario.id}: sin camino que cuide`)
    assert.ok(endings.some((n) => n.outcomeType === 'tense'), `${scenario.id}: sin camino que cueste`)
    assert.ok(endings.some((n) => n.outcomeType === 'recovered'), `${scenario.id}: sin ruta de recuperación`)
    for (const ending of endings) {
      assert.ok(ending.takeaway?.length > 15, `${scenario.id}: final sin aprendizaje`)
      assert.ok(!/\d+\s*(puntos|pts)/i.test(ending.summary + ending.takeaway), `${scenario.id}: lenguaje de puntaje`)
    }
    const start = scenario.nodes[scenario.startNode]
    assert.ok(start.choices.length >= 2, `${scenario.id}: inicio sin decisiones reales`)
  }
})
