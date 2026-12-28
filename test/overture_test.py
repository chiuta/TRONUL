import importlib.util, pathlib, sys, types, unittest
sys.modules.setdefault('duckdb', types.ModuleType('duckdb'))
spec = importlib.util.spec_from_file_location('ov', pathlib.Path(__file__).parent.parent / 'tools' / 'fetch-overture.py')
ov = importlib.util.module_from_spec(spec); spec.loader.exec_module(ov)

class T(unittest.TestCase):
    def test_classify(self):
        self.assertEqual(ov.classify('gas_station', 'Petrom Unirii', 'Petrom', 0.9)[0], 'Benzinărie · Petrom')
        self.assertIsNone(ov.classify('gas_station', 'x', None, 0.5))
        self.assertIsNone(ov.classify('fast_food_restaurant', 'Shaormeria', None, 0.9))
        self.assertIsNone(ov.classify('public_restroom', 'Inchiriere Toalete Ecologice', None, 0.9))
        self.assertEqual(ov.classify('public_restroom', 'toalete publice la Cetatea Oradea', None, 0.9)[1], 0)

    def test_dedupe(self):
        rows = [[44.4, 26.1], [44.4001, 26.1], [44.41, 26.1]]
        self.assertEqual(ov.dedupe(rows, []), [rows[0], rows[2]])
        self.assertEqual(ov.dedupe(rows, [[44.41, 26.1]]), [rows[0]])

if __name__ == '__main__':
    unittest.main()
