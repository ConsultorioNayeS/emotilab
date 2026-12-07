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
