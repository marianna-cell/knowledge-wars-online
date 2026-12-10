/**
 * theories/python.js — уроки по Python (25 тем).
 *
 * Формат разметки урока (парсится в views.js → renderLesson):
 *   ~~~python ... ~~~   — блок кода
 *   ## Заголовок        — подзаголовок
 *   - пункт             — список
 *   > текст             — важная заметка
 *   пустая строка       — граница абзаца
 */
export default {
  python_intro: `Python — язык программирования, на котором пишут почти как на английском. Программа — это список инструкций, которые компьютер выполняет сверху вниз, строка за строкой.

## Первая программа: print

print — самая первая функция, которую узнаёт каждый. Она выводит значение на экран.

~~~python
print("Привет, мир!")
print(2 + 2)
print("Мне", 15, "лет")
~~~

Результат:

~~~text
Привет, мир!
4
Мне 15 лет
~~~

> print может принимать несколько значений через запятую — он выведет их через пробел.

## input — спросить у пользователя

input показывает подсказку и ждёт, пока человек что-то введёт и нажмёт Enter. Возвращает всегда строку (str), даже если ввели число.

~~~python
name = input("Как тебя зовут? ")
print("Привет,", name)
~~~

Если нужно число, его надо преобразовать:

~~~python
age = int(input("Сколько тебе лет? "))
print("Через год будет", age + 1)
~~~

> input всегда возвращает строку. Забыл int() — получишь склейку строк вместо сложения: "15" + 1 вызовет ошибку.

## Отступы — это синтаксис

В Python блок кода выделяется отступом в 4 пробела. Это не оформление, а часть языка: без отступа программа не запустится.

## Комментарии

Решётка # делает остаток строки комментарием. Комментарий нужен, чтобы объяснить смысл, а не пересказать код.

~~~python
# считаем площадь прямоугольника
a = 5
b = 3
print(a * b)
~~~

## Что важно запомнить

- print(...) — вывести на экран
- input(...) — спросить у пользователя (всегда строка)
- int(), float(), str() — преобразование типов
- отступ 4 пробела открывает блок кода
- # — комментарий`,

  python_vars: `Переменная — это имя, под которым хранится значение. В Python не нужно объявлять тип: переменная создаётся в момент присваивания знаком =.

~~~python
x = 10          # int — целое
pi = 3.14       # float — дробное
name = "Аня"    # str — строка
ok = True       # bool — логическое
nothing = None  # отсутствие значения
~~~

## Типы и type()

type() показывает тип значения. Это первый инструмент отладки.

~~~python
print(type(42))      # <class 'int'>
print(type(3.14))    # <class 'float'>
print(type("42"))    # <class 'str'>
print(type(True))    # <class 'bool'>
~~~

## Преобразование типов

Данные из input всегда строки, поэтому числа приходится преобразовывать.

~~~python
a = int("7")       # 7
b = float("2.5")   # 2.5
c = str(100)       # "100"
~~~

> int("2.5") вызовет ошибку: строка с точкой не является целым числом. Для дробных используй float().

## Имена переменных

Можно: буквы, цифры, подчёркивание. Нельзя начинать с цифры и использовать пробелы.

~~~python
user_name = "Аня"   # хорошо
2var = 5            # ошибка: начинается с цифры
my var = 5          # ошибка: пробел
~~~

## Динамическая типизация

Одна и та же переменная может менять тип — Python не запрещает.

~~~python
x = 5
print(x)      # 5
x = "пять"
print(x)      # пять
~~~

## Ввод чисел в одной строке

Частая задача — прочитать несколько чисел через пробел.

~~~python
a, b = input("Два числа: ").split()
a, b = int(a), int(b)
print(a + b)
~~~

## Что важно запомнить

- = это присваивание, == это сравнение
- type(x) показывает тип
- int(), float(), str() преобразуют типы
- имя переменной не может начинаться с цифры`,

  python_strings: `Строка — это текст в кавычках: одинарных или двойных, разницы нет.

~~~python
s = "Python"
t = 'Python'
print(s == t)   # True
~~~

## Индексы и срезы

Каждый символ имеет номер, начиная с нуля. Отрицательные индексы считают с конца.

~~~python
s = "Python"
print(s[0])     # P
print(s[-1])    # n
print(s[0:3])   # Pyt  (с 0 по 2, не включая 3)
print(s[2:])    # thon
print(s[:3])    # Pyt
print(s[::-1])  # nohtyP — переворот строки
~~~

> Срез s[a:b] берёт символы с a до b, но b не включается. Это самая частая ошибка новичков.

## Полезные методы

~~~python
s = "  Привет, Мир  "
print(s.strip())          # "Привет, Мир" — убрать пробелы по краям
print(s.upper())          # ПРИВЕТ, МИР
print(s.lower())          # привет, мир
print(s.replace("Мир", "Python"))
print("a,b,c".split(",")) # ['a', 'b', 'c']
print("-".join(["a","b"]))# a-b
print(len(s))             # длина строки
~~~

## f-строки — самый удобный способ склейки

Перед кавычками ставится f, а внутри в фигурных скобках — выражения.

~~~python
name = "Аня"
age = 15
print(f"{name} учится в {age + 1} классе")
print(f"2 + 2 = {2 + 2}")
~~~

## Строки неизменяемы

Изменить символ по индексу нельзя — нужно собрать новую строку.

~~~python
s = "кот"
# s[0] = "б"   # ошибка
s = "б" + s[1:]
print(s)       # бот
~~~

## Что важно запомнить

- индексация с нуля, s[-1] — последний символ
- срез s[a:b] не включает b
- f"{x}" — подстановка значения в строку
- строки неизменяемы`,

  python_lists: `Список — упорядоченная изменяемая коллекция. Записывается в квадратных скобках.

~~~python
nums = [10, 20, 30]
mixed = [1, "два", 3.0, True]
empty = []
~~~

## Доступ и изменение

~~~python
nums = [10, 20, 30]
print(nums[0])    # 10
print(nums[-1])   # 30
nums[1] = 99
print(nums)       # [10, 99, 30]
~~~

## Основные методы

~~~python
nums = [3, 1, 2]
nums.append(4)        # добавить в конец   -> [3, 1, 2, 4]
nums.insert(0, 9)     # вставить по индексу -> [9, 3, 1, 2, 4]
nums.remove(1)        # удалить значение    -> [9, 3, 2, 4]
last = nums.pop()     # взять с конца, last = 4
nums.sort()           # отсортировать по возрастанию
nums.reverse()        # развернуть
print(len(nums))      # количество элементов
print(sum(nums))      # сумма
~~~

> append добавляет один элемент, extend — все элементы другого списка. Не путай: append([1,2]) добавит список внутрь списка.

## Перебор списка

~~~python
fruits = ["яблоко", "банан", "груша"]
for f in fruits:
    print(f)
~~~

## Списки и ссылки

Список — изменяемый объект. Присваивание копирует ссылку, а не данные.

~~~python
a = [1, 2, 3]
b = a          # та же ссылка!
b.append(4)
print(a)       # [1, 2, 3, 4] — изменился и a

c = a.copy()   # настоящая копия
c.append(5)
print(a)       # [1, 2, 3, 4]
~~~

## Что важно запомнить

- список изменяемый, индексация с нуля
- append / insert / remove / pop / sort
- b = a не копирует список, нужен .copy()
- len(), sum(), min(), max() работают со списками`,

  python_tuples: `Кортеж — как список, но неизменяемый. Записывается в круглых скобках.

~~~python
point = (3, 5)
rgb = (255, 128, 0)
one = (42,)      # кортеж из одного элемента — запятая обязательна
empty = ()
~~~

## Чтение

~~~python
point = (3, 5)
print(point[0])   # 3
print(len(point)) # 2
print(point + (7,))  # (3, 5, 7)
~~~

## Распаковка

Самое частое применение кортежей — вернуть несколько значений и сразу разложить их по переменным.

~~~python
x, y = (3, 5)
print(x, y)      # 3 5

a, b = b, a      # обмен значений без третьей переменной
~~~

## Зачем нужны кортежи

- защита от случайного изменения данных
- кортеж можно использовать как ключ словаря, список — нельзя
- кортежи чуть быстрее и занимают меньше памяти
- функции часто возвращают именно кортеж

~~~python
def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([4, 1, 9])
print(lo, hi)    # 1 9
~~~

> Кортеж нельзя изменить: point[0] = 10 вызовет ошибку TypeError. Но если внутри кортежа лежит список, сам список менять можно.

## Что важно запомнить

- кортеж неизменяемый, список изменяемый
- (42,) — кортеж из одного элемента
- распаковка a, b = ... очень удобна
- кортеж годится в ключи словаря`,

  python_dicts: `Словарь хранит пары «ключ → значение». Записывается в фигурных скобках.

~~~python
student = {
    "name": "Аня",
    "age": 15,
    "grades": [5, 4, 5],
}
~~~

## Доступ к значениям

~~~python
print(student["name"])          # Аня
print(student.get("age"))       # 15
print(student.get("phone", "—"))# — (значение по умолчанию)
~~~

> student["phone"] вызовет KeyError, если ключа нет. student.get("phone") вернёт None и не упадёт — используй get для необязательных полей.

## Добавление, изменение, удаление

~~~python
student["city"] = "Москва"   # добавить
student["age"] = 16          # изменить
del student["city"]          # удалить
print("name" in student)     # True — проверка ключа
~~~

## Перебор

~~~python
for key in student:
    print(key)

for key, value in student.items():
    print(key, "=", value)

print(list(student.keys()))
print(list(student.values()))
~~~

## Вложенные структуры

Словари часто вкладывают друг в друга — так хранят данные из API и JSON.

~~~python
users = {
    "anya": {"age": 15, "points": 40},
    "ivan": {"age": 16, "points": 25},
}
print(users["anya"]["points"])   # 40
~~~

## Что важно запомнить

- ключи уникальны и неизменяемы (строка, число, кортеж)
- .get(key, default) безопаснее, чем [key]
- .items() даёт пары ключ-значение
- in проверяет наличие ключа`,

  python_sets: `Множество — коллекция уникальных элементов без порядка. Записывается в фигурных скобках, как словарь, но без двоеточия.

~~~python
s = {1, 2, 3}
empty = set()     # {} — это пустой словарь, не множество!
~~~

## Удаление дубликатов

Самое частое применение — убрать повторы.

~~~python
nums = [1, 2, 2, 3, 3, 3]
unique = set(nums)
print(unique)        # {1, 2, 3}
print(len(unique))   # 3
~~~

## Операции над множествами

~~~python
a = {1, 2, 3}
b = {3, 4, 5}

print(a | b)   # {1, 2, 3, 4, 5} объединение
print(a & b)   # {3}             пересечение
print(a - b)   # {1, 2}          разность
print(a ^ b)   # {1, 2, 4, 5}    симметричная разность
~~~

## Добавление и проверка

~~~python
s = {1, 2}
s.add(3)        # {1, 2, 3}
s.discard(1)    # {2, 3} — без ошибки, если нет
print(2 in s)   # True
~~~

> Порядок элементов в множестве не гарантирован. Нельзя взять s[0] — обращение по индексу не работает.

## Что важно запомнить

- множество хранит только уникальные значения
- set() — пустое множество, {} — пустой словарь
- | & - ^ — объединение, пересечение, разность
- in работает очень быстро`,

  python_if: `if выполняет блок кода только при истинном условии. Отступ в 4 пробела обязателен.

~~~python
age = 15
if age >= 18:
    print("Взрослый")
else:
    print("Ребёнок")
~~~

## elif — несколько вариантов

~~~python
score = 82
if score >= 90:
    print("5")
elif score >= 75:
    print("4")
elif score >= 60:
    print("3")
else:
    print("2")
~~~

> elif проверяется только если предыдущие условия оказались ложными. Порядок важен: сначала самые строгие условия.

## Операторы сравнения

- == равно, != не равно
- < > <= >= — сравнение чисел и строк
- and — оба условия истинны
- or — хотя бы одно истинно
- not — отрицание

~~~python
x = 10
if x > 0 and x % 2 == 0:
    print("положительное и чётное")
~~~

## Вложенные условия

~~~python
num = int(input("Число: "))
if num > 0:
    if num % 2 == 0:
        print("положительное чётное")
    else:
        print("положительное нечётное")
else:
    print("не положительное")
~~~

## Тернарное выражение

Короткая запись if/else в одну строку.

~~~python
age = 20
status = "взрослый" if age >= 18 else "ребёнок"
print(status)
~~~

## Что важно запомнить

- после условия ставится двоеточие
- тело блока — с отступом 4 пробела
- == сравнение, = присваивание
- elif вместо длинной цепочки else: if
- пустая строка "" и 0 считаются ложью`,

  python_loops: `Цикл повторяет блок кода. В Python два цикла: for (перебор известного набора) и while (пока условие истинно).

## for — перебор последовательности

~~~python
for i in range(5):
    print(i)
# 0 1 2 3 4
~~~

range(5) даёт числа 0, 1, 2, 3, 4 — правая граница не включается.

~~~python
for i in range(2, 6):     # 2 3 4 5
    print(i)

for i in range(10, 0, -2): # 10 8 6 4 2
    print(i)
~~~

Перебор списка и строки:

~~~python
for fruit in ["яблоко", "банан"]:
    print(fruit)

for letter in "abc":
    print(letter)
~~~

## while — пока условие истинно

~~~python
n = 5
while n > 0:
    print(n)
    n -= 1        # без этой строки цикл будет бесконечным!
print("Старт!")
~~~

> В while обязательно меняй условие внутри тела. Забыл n -= 1 — программа зависнет.

## Сумма и счётчик

~~~python
total = 0
for i in range(1, 101):
    total += i
print(total)      # 5050
~~~

## break и continue

~~~python
for i in range(10):
    if i == 5:
        break        # выйти из цикла совсем
    print(i)         # 0 1 2 3 4

for i in range(5):
    if i % 2 == 0:
        continue     # пропустить итерацию
    print(i)         # 1 3
~~~

## input в цикле

~~~python
total = 0
for _ in range(3):
    total += int(input("Число: "))
print("Сумма:", total)
~~~

## Что важно запомнить

- range(a, b) не включает b
- while требует изменения условия внутри
- break выходит, continue пропускает шаг
- range(3) → 0, 1, 2`,

  python_functions: `Функция — именованный блок кода, который можно вызывать много раз. Объявляется словом def.

~~~python
def greet():
    print("Привет!")

greet()
greet()
~~~

## Параметры и return

~~~python
def add(a, b):
    return a + b

result = add(2, 3)
print(result)     # 5
~~~

> return возвращает результат и сразу завершает функцию. Без return функция вернёт None.

## Значения по умолчанию

~~~python
def greet(name, greeting="Привет"):
    return f"{greeting}, {name}!"

print(greet("Аня"))                # Привет, Аня!
print(greet("Иван", "Здравствуй")) # Здравствуй, Иван!
~~~

## Несколько возвращаемых значений

~~~python
def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([3, 1, 7])
print(lo, hi)    # 1 7
~~~

## Именованные аргументы

~~~python
def rect(width, height):
    return width * height

print(rect(2, 5))                 # 10
print(rect(height=5, width=2))    # 10 — порядок не важен
~~~

## Область видимости

Переменная, созданная внутри функции, снаружи не видна.

~~~python
def calc():
    inner = 10
    return inner

print(calc())    # 10
# print(inner)   # ошибка: name 'inner' is not defined
~~~

## *args и **kwargs

~~~python
def total(*nums):
    return sum(nums)

print(total(1, 2, 3))    # 6

def show(**info):
    print(info)

show(name="Аня", age=15) # {'name': 'Аня', 'age': 15}
~~~

## Что важно запомнить

- def имя(параметры): и отступ в теле
- return возвращает значение и завершает функцию
- без return результат — None
- параметры по умолчанию идут последними`,

  python_modules: `Модуль — это файл с кодом .py. Импорт позволяет использовать чужой код, не копируя его.

~~~python
import math

print(math.sqrt(16))   # 4.0
print(math.pi)         # 3.141592653589793
print(math.floor(3.7)) # 3
~~~

## Формы импорта

~~~python
import math                # math.sqrt(...)
from math import sqrt      # sqrt(...)
from math import sqrt, pi  # несколько имён
import math as m           # m.sqrt(...)
from math import *         # всё сразу (не рекомендуется)
~~~

> from math import * засоряет пространство имён и скрывает, откуда взялась функция. Лучше импортировать конкретные имена.

## Свой модуль

Файл helpers.py:

~~~python
def double(x):
    return x * 2
~~~

Файл main.py в той же папке:

~~~python
import helpers
print(helpers.double(5))   # 10

from helpers import double
print(double(5))           # 10
~~~

## Точка входа

Конструкция ниже позволяет файлу работать и как модуль, и как программа.

~~~python
def main():
    print("Программа запущена")

if __name__ == "__main__":
    main()
~~~

> __name__ равно "__main__" только когда файл запущен напрямую. При импорте там будет имя модуля, и main() не вызовется.

## Что важно запомнить

- import module / from module import name
- math, random, datetime — стандартная библиотека
- свой модуль — просто файл .py рядом
- if __name__ == "__main__": — защита точки входа`,

  python_files: `Файлы открывают функцией open(). Главное правило — закрывать файл, и лучше всего делать это через with.

~~~python
with open("data.txt", "w", encoding="utf-8") as f:
    f.write("Первая строка\\n")
    f.write("Вторая строка\\n")
~~~

with закрывает файл автоматически, даже если внутри произошла ошибка.

## Чтение целиком

~~~python
with open("data.txt", "r", encoding="utf-8") as f:
    text = f.read()
print(text)
~~~

## Чтение по строкам

~~~python
with open("data.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
~~~

> strip() убирает символ перевода строки \\n в конце. Без него print добавит ещё один перевод и появятся пустые строки.

## Режимы открытия

- "r" — чтение (по умолчанию), файл должен существовать
- "w" — запись, старый файл стирается
- "a" — дозапись в конец
- "x" — создать новый, ошибка если существует
- "rb" / "wb" — бинарный режим

~~~python
with open("log.txt", "a", encoding="utf-8") as f:
    f.write("новая запись\\n")
~~~

## Чтение в список строк

~~~python
with open("data.txt", encoding="utf-8") as f:
    lines = f.readlines()
print(len(lines))
~~~

## Что важно запомнить

- with open(...) as f: — безопасный способ
- "w" стирает содержимое файла
- encoding="utf-8" нужен для русских букв
- strip() убирает \\n в конце строки`,

  python_exceptions: `Ошибка (исключение) останавливает программу. try/except позволяет перехватить её и продолжить работу.

~~~python
try:
    x = int(input("Число: "))
    print(10 / x)
except ValueError:
    print("Это не число")
except ZeroDivisionError:
    print("На ноль делить нельзя")
~~~

## finally и else

~~~python
try:
    f = open("data.txt", encoding="utf-8")
except FileNotFoundError:
    print("Файл не найден")
else:
    print("Файл открыт")
    f.close()
finally:
    print("Этот блок выполнится всегда")
~~~

## raise — выбросить свою ошибку

~~~python
def check_age(age):
    if age < 0:
        raise ValueError("Возраст не может быть отрицательным")
    return age

try:
    check_age(-5)
except ValueError as e:
    print("Ошибка:", e)
~~~

> Ловить всё подряд через except Exception: опасно — так скрываются настоящие баги. Перехватывай конкретные типы ошибок.

## Частые исключения

- ValueError — неверное значение (int("abc"))
- TypeError — неверный тип (1 + "a")
- ZeroDivisionError — деление на ноль
- IndexError — выход за границы списка
- KeyError — нет такого ключа
- FileNotFoundError — нет файла

## Своё исключение

~~~python
class MyError(Exception):
    pass

raise MyError("что-то пошло не так")
~~~

## Что важно запомнить

- try/except перехватывает ошибки
- finally выполняется всегда
- raise выбрасывает исключение
- перехватывай конкретные типы, а не всё подряд`,

  python_oop: `Класс — шаблон для создания объектов. Объект хранит данные (атрибуты) и умеет выполнять действия (методы).

~~~python
class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def bark(self):
        return f"{self.name}: гав!"

rex = Dog("Рекс", 3)
print(rex.name)     # Рекс
print(rex.bark())   # Рекс: гав!
~~~

## __init__ и self

__init__ вызывается автоматически при создании объекта. self — ссылка на сам объект: через него метод обращается к своим данным.

> self пишется первым параметром каждого обычного метода, но при вызове его не передают: rex.bark() подставит self сам.

## Атрибуты класса и экземпляра

~~~python
class Counter:
    total = 0            # общий для всех

    def __init__(self):
        self.value = 0   # у каждого свой

    def inc(self):
        self.value += 1
        Counter.total += 1

a = Counter()
a.inc()
b = Counter()
print(a.value, b.value, Counter.total)   # 1 0 1
~~~

## @property

Позволяет обращаться к методу как к атрибуту.

~~~python
class Circle:
    def __init__(self, r):
        self.r = r

    @property
    def area(self):
        return 3.14159 * self.r ** 2

c = Circle(2)
print(c.area)     # без скобок
~~~

## Что важно запомнить

- class Имя: — объявление класса
- __init__ — конструктор
- self — ссылка на объект
- объект = Класс(аргументы)
- @property — метод как атрибут`,

  python_inheritance: `Наследование позволяет создать новый класс на основе существующего и переиспользовать его код.

~~~python
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Cat(Animal):
    def speak(self):
        return "мяу"

a = Animal("зверь")
c = Cat("Мурка")
print(a.speak())    # ...
print(c.speak())    # мяу
~~~

## super() — вызвать родителя

~~~python
class Animal:
    def __init__(self, name):
        self.name = name

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)   # не забыть родительский конструктор
        self.breed = breed

d = Dog("Рекс", "овчарка")
print(d.name, d.breed)   # Рекс овчарка
~~~

> Если в дочернем классе есть свой __init__, родительский сам не вызовется. Нужно явно вызвать super().__init__(...).

## isinstance и issubclass

~~~python
print(isinstance(d, Animal))    # True — Dog является Animal
print(issubclass(Dog, Animal))  # True
~~~

## Множественное наследование

~~~python
class A:
    def hi(self):
        return "A"

class B:
    def hi(self):
        return "B"

class C(A, B):
    pass

print(C().hi())   # A — берётся первый по порядку (MRO)
~~~

## Что важно запомнить

- class Child(Parent): — наследование
- super().__init__() вызывает конструктор родителя
- дочерний класс может переопределить метод
- isinstance(obj, Class) проверяет тип с учётом наследования`,

  python_magic: `Магические методы (dunder) начинаются и заканчиваются двумя подчёркиваниями. Они позволяют встроенным операциям работать с твоими объектами.

~~~python
class Money:
    def __init__(self, rub):
        self.rub = rub

    def __str__(self):
        return f"{self.rub} ₽"

    def __add__(self, other):
        return Money(self.rub + other.rub)

    def __eq__(self, other):
        return self.rub == other.rub

a = Money(100)
b = Money(50)
print(a)            # 100 ₽      — работает __str__
print(a + b)        # 150 ₽      — работает __add__
print(a == Money(100))   # True   — работает __eq__
~~~

## Часто используемые

- __init__ — создание объекта
- __str__ — для print() и str()
- __repr__ — для отладки и списков
- __len__ — для len()
- __getitem__ — для obj[key]
- __eq__, __lt__ — сравнение
- __add__, __sub__ — арифметика
- __iter__, __next__ — перебор в for

## __str__ против __repr__

~~~python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __str__(self):
        return f"точка ({self.x}, {self.y})"

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

p = Point(1, 2)
print(p)        # точка (1, 2)   — __str__
print([p])      # [Point(1, 2)]  — __repr__
~~~

> __str__ — для человека, __repr__ — для разработчика. Если определить только __repr__, он подменит и __str__.

## Что важно запомнить

- dunder-методы включают объект во встроенные операции
- __str__ для print, __repr__ для отладки
- __len__ даёт len(), __getitem__ даёт []
- __eq__ нужен, чтобы == сравнивал по смыслу`,

  python_decorators: `Декоратор — функция, которая принимает другую функцию и возвращает её улучшенную версию. Записывается через @ перед объявлением.

~~~python
def logger(func):
    def wrapper(*args, **kwargs):
        print("Вызов:", func.__name__)
        result = func(*args, **kwargs)
        print("Результат:", result)
        return result
    return wrapper

@logger
def add(a, b):
    return a + b

add(2, 3)
# Вызов: add
# Результат: 5
~~~

## Как это работает

Запись @logger над функцией add означает add = logger(add). Внутри wrapper можно сделать что угодно до и после вызова.

## functools.wraps

Без wraps обёрнутая функция теряет имя и документацию.

~~~python
import functools

def logger(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print("Вызов:", func.__name__)
        return func(*args, **kwargs)
    return wrapper
~~~

## Декоратор с параметром

~~~python
def repeat(times):
    def decorator(func):
        def wrapper(*args, **kwargs):
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def hello():
    print("привет")

hello()   # привет три раза
~~~

> *args и **kwargs в wrapper обязательны, иначе обёрнутая функция не сможет принимать аргументы.

## Где применяют

- логирование и замер времени
- проверка прав доступа
- кэширование (@functools.lru_cache)
- повторные попытки при ошибках

## Что важно запомнить

- @decorator = func = decorator(func)
- wrapper принимает *args, **kwargs
- functools.wraps сохраняет метаданные
- декоратор с параметром — три уровня вложенности`,

  python_iterators: `Итератор — объект, который выдаёт элементы по одному. Генератор — простой способ его создать через yield.

~~~python
def countdown(n):
    while n > 0:
        yield n
        n -= 1

for x in countdown(3):
    print(x)
# 3 2 1
~~~

## yield против return

return завершает функцию и возвращает одно значение. yield приостанавливает функцию, отдаёт значение и продолжает с того же места при следующем запросе.

~~~python
def gen():
    print("старт")
    yield 1
    print("середина")
    yield 2
    print("конец")

for v in gen():
    print("получили", v)
~~~

> Генератор ленивый: код внутри выполняется только когда запрашивают следующий элемент. Это экономит память на больших данных.

## next() и StopIteration

~~~python
g = countdown(2)
print(next(g))   # 2
print(next(g))   # 1
# next(g)        # StopIteration
~~~

## Бесконечный генератор

~~~python
def naturals():
    n = 1
    while True:
        yield n
        n += 1

g = naturals()
print(next(g), next(g), next(g))   # 1 2 3
~~~

## Что важно запомнить

- yield делает функцию генератором
- генератор выдаёт значения по одному и экономит память
- next() берёт следующий элемент
- когда элементы кончились — StopIteration`,

  python_comprehensions: `Генератор списка (list comprehension) — короткая запись цикла, который собирает новый список.

~~~python
squares = [x ** 2 for x in range(5)]
print(squares)     # [0, 1, 4, 9, 16]
~~~

То же самое обычным циклом:

~~~python
squares = []
for x in range(5):
    squares.append(x ** 2)
~~~

## С условием

~~~python
evens = [x for x in range(10) if x % 2 == 0]
print(evens)       # [0, 2, 4, 6, 8]
~~~

## С преобразованием

~~~python
words = ["яблоко", "груша"]
upper = [w.upper() for w in words]
lengths = [len(w) for w in words]
print(upper, lengths)   # ['ЯБЛОКО', 'ГРУША'] [6, 5]
~~~

## if/else внутри

~~~python
labels = ["чёт" if x % 2 == 0 else "нечёт" for x in range(4)]
print(labels)   # ['чёт', 'нечёт', 'чёт', 'нечёт']
~~~

## Словари и множества

~~~python
d = {x: x ** 2 for x in range(3)}
print(d)        # {0: 0, 1: 1, 2: 4}

s = {x % 3 for x in range(10)}
print(s)        # {0, 1, 2}
~~~

> Не делай вложенные comprehension на три уровня — читаемость падает. Если не помещается в одну строку, лучше обычный цикл.

## Что важно запомнить

- [выражение for x in ...] — новый список
- if в конце фильтрует элементы
- {k: v for ...} — словарь, {x for ...} — множество
- (x for x in ...) — генератор, не список`,

  python_lambdas: `lambda — короткая анонимная функция из одного выражения. Записывается в одну строку.

~~~python
square = lambda x: x ** 2
print(square(5))    # 25

add = lambda a, b: a + b
print(add(2, 3))    # 5
~~~

## Где lambda действительно удобна

В аргументах функций, которые принимают другую функцию.

~~~python
nums = [3, 1, 2]
nums.sort(key=lambda x: -x)
print(nums)     # [3, 2, 1] — по убыванию

pairs = [("б", 2), ("а", 1)]
pairs.sort(key=lambda p: p[0])
print(pairs)    # [('а', 1), ('б', 2)]
~~~

## map, filter, sorted

~~~python
nums = [1, 2, 3, 4]
print(list(map(lambda x: x * 2, nums)))       # [2, 4, 6, 8]
print(list(filter(lambda x: x % 2 == 0, nums)))# [2, 4]
print(sorted(nums, key=lambda x: -x))         # [4, 3, 2, 1]
~~~

> В современном Python map/filter с lambda часто заменяют генераторами списка: [x * 2 for x in nums] читается понятнее.

## Ограничения

lambda умеет только вернуть одно выражение. Ветвления, циклы и несколько строк — только через def.

~~~python
# так нельзя:
# f = lambda x: if x > 0: return x

# так можно (тернарное выражение):
f = lambda x: "плюс" if x > 0 else "минус"
print(f(5))    # плюс
~~~

## Что важно запомнить

- lambda аргументы: выражение
- результат выражения возвращается автоматически
- удобна в key=, map(), filter()
- для сложной логики используй def`,

  python_builtins: `Встроенные функции доступны без импорта. Их полезно знать наизусть — они делают код короче.

## Числа

~~~python
print(abs(-5))        # 5
print(round(3.567, 1))# 3.6
print(max(3, 7, 2))   # 7
print(min([4, 1, 9])) # 1
print(sum([1, 2, 3])) # 6
print(pow(2, 10))     # 1024
~~~

## Последовательности

~~~python
print(len("привет"))          # 6
print(sorted([3, 1, 2]))      # [1, 2, 3]
print(list(reversed([1, 2, 3])))# [3, 2, 1]
print(list(zip([1, 2], ["a", "b"])))  # [(1, 'a'), (2, 'b')]
~~~

## enumerate — индекс и значение

~~~python
fruits = ["яблоко", "банан"]
for i, fruit in enumerate(fruits, start=1):
    print(i, fruit)
# 1 яблоко
# 2 банан
~~~

## any и all

~~~python
nums = [2, 4, 6]
print(all(x % 2 == 0 for x in nums))   # True — все чётные
print(any(x > 5 for x in nums))        # True — есть больше 5
~~~

## Проверка типа

~~~python
print(isinstance(5, int))       # True
print(isinstance("5", int))     # False
print(type(5) == int)           # True
~~~

> isinstance учитывает наследование, type() == — нет. Для проверок лучше isinstance.

## Что важно запомнить

- len, sum, min, max, abs, round, sorted
- enumerate даёт пары индекс-значение
- zip склеивает последовательности
- any/all — проверка условий по коллекции`,

  python_recursion: `Рекурсия — когда функция вызывает саму себя. Обязательно нужен базовый случай, иначе будет бесконечный вызов.

~~~python
def factorial(n):
    if n <= 1:          # базовый случай
        return 1
    return n * factorial(n - 1)

print(factorial(5))     # 120
~~~

Как это разворачивается: 5 * 4 * 3 * 2 * 1.

## Числа Фибоначчи

~~~python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print([fib(i) for i in range(8)])   # [0, 1, 1, 2, 3, 5, 8, 13]
~~~

> Наивная рекурсия Фибоначчи очень медленная: fib(35) считает одни и те же значения тысячи раз. Для скорости используют цикл или кэш functools.lru_cache.

## Сумма списка

~~~python
def total(nums):
    if not nums:
        return 0
    return nums[0] + total(nums[1:])

print(total([1, 2, 3, 4]))   # 10
~~~

## Глубина рекурсии

Python ограничивает глубину примерно 1000 вызовами.

~~~python
import sys
print(sys.getrecursionlimit())   # 1000
sys.setrecursionlimit(2000)
~~~

## Когда рекурсия уместна

- обход дерева или вложенных структур
- задачи «разделяй и властвуй» (быстрая сортировка, бинарный поиск)
- когда цикл получается заметно сложнее рекурсии

## Что важно запомнить

- рекурсия = функция вызывает себя
- без базового случая — RecursionError
- каждый вызов тратит память стека
- цикл часто быстрее и экономнее`,

  python_libraries: `Стандартная библиотека идёт вместе с Python — ничего устанавливать не нужно. Вот самые полезные модули.

## math

~~~python
import math
print(math.sqrt(25))    # 5.0
print(math.floor(3.9))  # 3
print(math.ceil(3.1))   # 4
print(math.pi)          # 3.141592653589793
~~~

## random

~~~python
import random
print(random.randint(1, 6))         # от 1 до 6 включительно
print(random.choice(["a", "b", "c"]))
nums = [1, 2, 3, 4]
random.shuffle(nums)
print(nums)
~~~

## datetime

~~~python
from datetime import datetime, date
now = datetime.now()
print(now.year, now.month, now.day)
print(now.strftime("%d.%m.%Y %H:%M"))
~~~

## json

~~~python
import json
data = {"name": "Аня", "age": 15}
text = json.dumps(data, ensure_ascii=False)
print(text)                       # {"name": "Аня", "age": 15}
back = json.loads(text)
print(back["name"])               # Аня
~~~

## collections

~~~python
from collections import Counter, defaultdict

print(Counter("абракадабра").most_common(2))
# [('а', 5), ('б', 2)]

d = defaultdict(int)
d["x"] += 1
print(d["x"])    # 1 — без KeyError
~~~

## Что важно запомнить

- math — математика, random — случайность
- json.dumps / json.loads — текст ↔ объект
- Counter считает повторы
- datetime — дата и время`,

  python_testing: `Тест — код, который проверяет другой код. Он ловит ошибки до того, как их увидит пользователь.

## assert — простейшая проверка

~~~python
def add(a, b):
    return a + b

assert add(2, 3) == 5
assert add(-1, 1) == 0
print("Все проверки прошли")
~~~

Если условие ложно, assert выбрасывает AssertionError.

## unittest — встроенный модуль

~~~python
import unittest

def add(a, b):
    return a + b

class TestAdd(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(add(2, 3), 5)

    def test_negative(self):
        self.assertEqual(add(-1, -1), -2)

if __name__ == "__main__":
    unittest.main()
~~~

## pytest — короче и удобнее

~~~python
def add(a, b):
    return a + b

def test_add():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-1, -1) == -2
~~~

Запуск: pytest в терминале. Функции с именем test_* находятся автоматически.

> Хороший тест проверяет одно поведение и имеет понятное имя. Плохой тест зависит от случайных данных или порядка запуска.

## Параметризация

~~~python
import pytest

@pytest.mark.parametrize("a,b,expected", [
    (2, 3, 5),
    (-1, 1, 0),
    (0, 0, 0),
])
def test_add(a, b, expected):
    assert a + b == expected
~~~

## Что важно запомнить

- тест проверяет ожидаемое поведение
- assert — самая простая проверка
- unittest встроен, pytest удобнее
- имена тестов начинаются с test_`,

  python_pip: `pip — менеджер пакетов Python. Через него ставят сторонние библиотеки с PyPI.

~~~bash
pip install requests
pip install requests==2.31.0
pip uninstall requests
pip list
~~~

## requirements.txt

Файл со списком зависимостей проекта.

~~~bash
pip freeze > requirements.txt
pip install -r requirements.txt
~~~

> Фиксируй версии в requirements.txt (requests==2.31.0), иначе через полгода проект может сломаться из-за несовместимого обновления.

## Виртуальное окружение

Отдельная папка со своими пакетами — чтобы проекты не конфликтовали.

~~~bash
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# macOS / Linux:
source .venv/bin/activate

pip install requests
deactivate
~~~

> Всегда создавай venv для нового проекта. Иначе пакеты разных проектов смешаются в одной системе.

## Пример использования пакета

~~~python
import requests

r = requests.get("https://api.github.com")
print(r.status_code)   # 200
print(r.json()["current_user_url"])
~~~

## Что важно запомнить

- pip install пакет — установка
- pip freeze > requirements.txt — зафиксировать версии
- venv изолирует зависимости проекта
- PyPI — главный репозиторий пакетов`,
};