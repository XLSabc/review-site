// 27　一趟计数，再找出现最多的字母
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
void freq(const char s[],int p[],char &ch,int &mx){
    for(int i=0;i<26;++i) p[i]=0;
    for(int i=0;s[i];++i){
        char c=s[i];
        if(c>='A' && c<='Z') c=c-'A'+'a';
        if(c>='a' && c<='z') ++p[c-'a'];
    }
    int k=0;
    for(int i=1;i<26;++i)
        if(p[i]>p[k]) k=i;
    mx=p[k];
    ch=mx ? char('a'+k) : '?';
}
int main(){
    int p[26],m;
    char ch;
    for(auto s:{"bA!ab","123","ZzA"}){freq(s,p,ch,m);cout<<ch<<m;}
    return 0;
}
