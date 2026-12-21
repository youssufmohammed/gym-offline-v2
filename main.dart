import 'package:flutter/material.dart';

void main() => runApp(const FitPulseApp());

class FitPulseApp extends StatelessWidget {
  const FitPulseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FitPulse v2',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark(useMaterial3: true),
      home: const TrackerHomePage(),
    );
  }
}

class WorkoutEntry {
  final String exercise;
  final double weightKg;
  final int reps;
  final int sets;
  WorkoutEntry(this.exercise, this.weightKg, this.reps, this.sets);
}

class MealItem {
  final String name;
  final int calories;
  final String goalTag;
  MealItem(this.name, this.calories, this.goalTag);
}

class TrackerHomePage extends StatefulWidget {
  const TrackerHomePage({super.key});

  @override
  State<TrackerHomePage> createState() => _TrackerHomePageState();
}

class _TrackerHomePageState extends State<TrackerHomePage> {
  double currentWeight = 70.0;
  double targetWeight = 76.0;
  int todayCalories = 0;

  final List<MealItem> mealsFolder = [
    MealItem('شوفان بالحليب والموز', 520, 'زيادة'),
    MealItem('صدور دجاج مشوية + أرز', 610, 'متوازن'),
    MealItem('تونة + سلطة', 340, 'نزول'),
  ];

  final List<WorkoutEntry> workouts = [];
  final exerciseCtrl = TextEditingController();
  final weightCtrl = TextEditingController();
  final repsCtrl = TextEditingController();
  final setsCtrl = TextEditingController(text: '3');

  void _addWorkout() {
    final name = exerciseCtrl.text.trim();
    final w = double.tryParse(weightCtrl.text) ?? 0;
    final r = int.tryParse(repsCtrl.text) ?? 0;
    final s = int.tryParse(setsCtrl.text) ?? 1;
    if (name.isEmpty || w <= 0 || r <= 0) return;
    setState(() {
      workouts.insert(0, WorkoutEntry(name, w, r, s));
      exerciseCtrl.clear();
      weightCtrl.clear();
      repsCtrl.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    final diff = targetWeight - currentWeight;
    final mode = diff > 0 ? 'زيادة وزن' : diff < 0 ? 'نقصان وزن' : 'تثبيت';
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        appBar: AppBar(title: const Text('FitPulse v2 (Dart / Flutter)')),
        body: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('الهدف: $mode (${diff >= 0 ? '+' : ''}${diff.toStringAsFixed(1)} كجم)'),
                    const SizedBox(height: 8),
                    Row(children: [
                      Expanded(child: Text('الحالي: ${currentWeight.toStringAsFixed(1)} كجم')),
                      Expanded(child: Text('المستهدف: ${targetWeight.toStringAsFixed(1)} كجم')),
                    ]),
                    Slider(
                      min: 40, max: 150, value: targetWeight.clamp(40, 150),
                      onChanged: (v) => setState(() => targetWeight = v),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            const Text('سجل التمارين (وزن / عدّات / مجموعات)', style: TextStyle(fontWeight: FontWeight.bold)),
            Row(children: [
              Expanded(flex: 2, child: TextField(controller: exerciseCtrl, decoration: const InputDecoration(hintText: 'التمرين'))),
              const SizedBox(width: 6),
              Expanded(child: TextField(controller: weightCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(hintText: 'كجم'))),
              const SizedBox(width: 6),
              Expanded(child: TextField(controller: repsCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(hintText: 'عدّات'))),
              IconButton(onPressed: _addWorkout, icon: const Icon(Icons.add_circle)),
            ]),
            ...workouts.map((w) => ListTile(
              title: Text(w.exercise),
              subtitle: Text('${w.weightKg} كجم × ${w.reps} عدّات × ${w.sets} مجموعات'),
            )),
            const Divider(height: 24),
            Text('فولدر الأكلات (اليوم: $todayCalories سعرة)', style: const TextStyle(fontWeight: FontWeight.bold)),
            ...mealsFolder.map((m) => ListTile(
              title: Text(m.name),
              subtitle: Text('${m.calories} سعرة • ${m.goalTag}'),
              trailing: ElevatedButton(
                onPressed: () => setState(() => todayCalories += m.calories),
                child: const Text('+ إضافة'),
              ),
            )),
          ],
        ),
      ),
    );
  }
}
