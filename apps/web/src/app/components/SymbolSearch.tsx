export default function SymbolSearch({ symbol, onSearch }: { symbol: string, onSearch: (symbol: string) => void }) {
  // Server Action style function
  async function handleSearch(formData: FormData) {
    const symbol = formData.get('symbol') as string;

    if (symbol) {
      onSearch(symbol.toUpperCase());
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 md:flex-row justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Market Terminal</h1>
        <p className="text-zinc-500 font-mono text-sm">ACTIVE_TICKER: {symbol}</p>
      </div>
      <form action={handleSearch} className="flex gap-2 justify-center">
        <input
          name='symbol'
          type='text'
          placeholder='Enter Ticker...'
          className="bg-zinc-900 border border-zinc-800 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500 w-48 md:w-64"
        />
        <button
          type='submit'
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >View Chart</button>
      </form>
    </div>
  )
}
