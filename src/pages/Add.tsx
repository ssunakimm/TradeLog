import React, { useState } from 'react';

export default function AddTrade() {
  const [ticker, setTicker] = useState('');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [price, setPrice] = useState<number | ''>('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trades = JSON.parse(localStorage.getItem('trades') || '[]');
    const next = [
      ...trades,
      { id: Date.now(), ticker, side, quantity, price, trade_date: new Date().toISOString() },
    ];
    localStorage.setItem('trades', JSON.stringify(next));
    alert('추가되었습니다.');
    setTicker('');
    setQuantity('');
    setPrice('');
  }

  return (
    <section className="form card">
      <div className="form__inner">
        <h2 className="home__title">거래 추가</h2>
        <form onSubmit={handleSubmit} className="form__body">
          <div className="form__row">
            <label>티커</label>
            <input className="input" value={ticker} onChange={(e) => setTicker(e.target.value)} />
          </div>
          <div className="form__row">
            <label>매수/매도</label>
            <select value={side} onChange={(e) => setSide(e.target.value as any)}>
              <option value="buy">매수</option>
              <option value="sell">매도</option>
            </select>
          </div>
          <div className="form__row">
            <label>수량</label>
            <input
              type="number"
              value={quantity as any}
              onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
          <div className="form__row">
            <label>가격</label>
            <input
              type="number"
              value={price as any}
              onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </div>
          <div className="form__row">
            <button className="app__nav-button app__nav-button--primary" type="submit">
              추가
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
