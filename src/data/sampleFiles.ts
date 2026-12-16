import type { MiniFile } from '../types/files'

export const DEMO_FILE_ID = 'scores_demo'

export const SAMPLE_FILES: MiniFile[] = [
  {
    id: DEMO_FILE_ID,
    name: 'scores_demo.mini',
    source: `#include <iostream>
using namespace std;

// Function to add two scores (tests Function Call Frame & Return)
int add(int a, int b) {
    int sum = a + b;
    return sum;
}

int main() {
    // 1. Two variable types on the Stack (int and bool)
    int quiz = 20;
    int exam = 22;
    bool isPassed = false;

    // 2. Dynamic variable in Heap memory (tests Heap Block & Pointer Arrow)
    int* totalScore = new int(0);

    // 3. Function call storing returned result in the dynamic variable
    *totalScore = add(quiz, exam);   // totalScore becomes 42

    // 4. Loop with a Conditional statement inside the body
    for (int round = 1; round <= 2; round++) {
        *totalScore = *totalScore + 4;   // Round 1: 46 | Round 2: 50

        if (*totalScore >= 50) {
            isPassed = true;             // Flips from false to true in Round 2
            cout << "Passed!" << endl;
        } else {
            cout << "Not yet" << endl;   // Runs in Round 1
        }
    }

    // 5. Free dynamic memory (tests Heap Deallocation)
    delete totalScore;
    return 0;
}
`,
  },
]
