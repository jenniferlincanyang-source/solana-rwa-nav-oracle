(function () {
  const FLOW_STEPS = [
    { id: 'node1', arrow: null, label: '线下估值', state: { nav: null, updated: null } },
    { id: 'node2', arrow: null, label: '数据签名', state: {} },
    { id: 'node3', arrow: null, label: '链上验证', state: {} },
    { id: 'node4', arrow: null, label: '状态更新', state: { nav: '1.02 USDC', updated: '已更新' } },
  ];

  const arrows = [];
  let currentStep = 0;
  let stateNav = '—';
  let stateUpdated = '—';

  function getEl(id) {
    return document.getElementById(id);
  }

  function initArrows() {
    const diagram = getEl('flowDiagram');
    if (!diagram) return;
    const arrowEls = diagram.querySelectorAll('.arrow.down');
    arrowEls.forEach((el, i) => {
      FLOW_STEPS[i].arrow = el;
      arrows.push(el);
    });
  }

  function setStateGrid(step, nav, updated) {
    const elStep = getEl('stateStep');
    const elNav = getEl('stateNav');
    const elUpdated = getEl('stateUpdated');
    if (elStep) elStep.textContent = String(step);
    if (elNav) elNav.textContent = nav != null ? nav : stateNav;
    if (elUpdated) elUpdated.textContent = updated != null ? updated : stateUpdated;
    if (nav != null) stateNav = nav;
    if (updated != null) stateUpdated = updated;
  }

  function activateNode(index) {
    FLOW_STEPS.forEach((s, i) => {
      const node = getEl(s.id);
      if (!node) return;
      node.classList.remove('active', 'done');
      if (i < index) node.classList.add('done');
      else if (i === index) node.classList.add('active');
    });
    arrows.forEach((arr, i) => {
      arr.classList.toggle('active', i < index);
    });
    if (index === 4) {
      setStateGrid(4, '1.02 USDC', new Date().toISOString().slice(0, 19).replace('T', ' '));
    } else {
      setStateGrid(index, index >= 3 ? '1.02 USDC' : '—', index >= 3 ? stateUpdated : '—');
    }
  }

  function runNextStep() {
    if (currentStep >= 4) {
      currentStep = 0;
      stateNav = '—';
      stateUpdated = '—';
      setStateGrid(0, '—', '—');
    }
    currentStep += 1;
    activateNode(currentStep);
  }

  function reset() {
    currentStep = 0;
    stateNav = '—';
    stateUpdated = '—';
    FLOW_STEPS.forEach((s) => {
      const node = getEl(s.id);
      if (node) node.classList.remove('active', 'done');
    });
    arrows.forEach((arr) => arr.classList.remove('active'));
    setStateGrid(0, '—', '—');
  }

  function isWhitelisted(input) {
    const lower = (input || '').toLowerCase().trim();
    if (lower.includes('black')) return false;
    if (lower.includes('white')) return true;
    return Math.random() > 0.5;
  }

  function checkCompliance() {
    const input = getEl('addressInput');
    const result = getEl('demoResult');
    if (!input || !result) return;
    const value = (input.value || '').trim();
    result.classList.remove('empty', 'allowed', 'blocked');
    if (!value) {
      result.classList.add('empty');
      result.textContent = '请输入地址或 white / black 进行模拟';
      return;
    }
    const allowed = isWhitelisted(value);
    result.classList.add(allowed ? 'allowed' : 'blocked');
    if (allowed) {
      result.textContent = '✓ 白名单通过 · 合约允许该地址接收 RWA 代币（transfer/mint 将继续执行）';
    } else {
      result.textContent = '✗ 非白名单 · 合约在代码层级拦截：return Err(ComplianceError::RecipientNotAllowed)，不执行 token 变更';
    }
  }

  function init() {
    initArrows();
    setStateGrid(0, '—', '—');

    const btnRun = getEl('btnRunFlow');
    const btnReset = getEl('btnReset');
    const btnCheck = getEl('btnCheck');

    if (btnRun) btnRun.addEventListener('click', runNextStep);
    if (btnReset) btnReset.addEventListener('click', reset);
    if (btnCheck) btnCheck.addEventListener('click', checkCompliance);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
