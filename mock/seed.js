const fs = require('node:fs')
const path = require('node:path')

const databasePath = path.join(__dirname, 'db.json')
const names = [
  '陈晨',
  '林悦',
  '周明',
  '王雪',
  '李然',
  '赵宁',
  '孙可',
  '吴桐',
  '郑好',
  '冯佳',
  '许安',
  '何静',
  '郭阳',
  '唐欣',
  '沈舟',
  '韩梅',
  '曹宇',
  '谢雨',
]
const genders = ['male', 'female', 'unknown']

const users = names.map((name, index) => {
  const sequence = String(index + 1).padStart(3, '0')
  const month = String((index % 12) + 1).padStart(2, '0')
  const day = String((index % 27) + 1).padStart(2, '0')

  return {
    id: `usr_${sequence}`,
    name,
    avatar: index % 6 === 5 ? '' : `https://i.pravatar.cc/160?img=${(index % 12) + 1}`,
    gender: genders[index % genders.length],
    birthday: `${1988 + (index % 20)}-${month}-${day}`,
    phone: `138${String(index + 1).padStart(8, '0')}`,
    email: `user${sequence}@example.com`,
  }
})

function writeDatabase() {
  fs.writeFileSync(databasePath, `${JSON.stringify({ users }, null, 2)}\n`, 'utf8')
  return databasePath
}

function ensureDatabase() {
  if (!fs.existsSync(databasePath)) {
    writeDatabase()
  }
}

if (require.main === module) {
  writeDatabase()
  console.log(`Seeded ${users.length} users into ${databasePath}`)
}

module.exports = { ensureDatabase, users }
