Ролик «Et si ton ombre pouvait vivre sa propre vie ?» (10:00) разбит на 3 части из-за лимита GitHub 100 МБ.
Склеить обратно:
  printf "file 'ombre_part1.mp4'\nfile 'ombre_part2.mp4'\nfile 'ombre_part3.mp4'\n" > l.txt && ffmpeg -f concat -i l.txt -c copy ombre_full.mp4
Лицензии звуков: ../ombre/звуки_лицензии.txt
