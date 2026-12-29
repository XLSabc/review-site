// 21　三位数反复相减，为什么会得到 495
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
void byValue(int x,int y){
    int t=x; x=y; y=t;
}
void byRef(int &x,int &y){
    int t=x;
    x=y;
    y=t;
}
void byPtr(int *x,int *y){
    int t=*x;
    *x=*y;
    *y=t;
}
void split3(int num,int *hi,int *lo){
    int a=num/100,b=num/10%10,c=num%10;
    if(a<b) byRef(a,b);
    if(a<c) byRef(a,c);
    if(b<c) byRef(b,c);
    *hi=100*a+10*b+c;
    *lo=100*c+10*b+a;
}
int step495(int num){
    int hi,lo;
    split3(num,&hi,&lo);
    return hi-lo;
}
int main(){
    int x=100;
    while(x!=495){ x=step495(x);
    cout<<x<<" ";
    }
    return 0;
}
